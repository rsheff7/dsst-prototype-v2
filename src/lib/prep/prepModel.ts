/**
 * Phone prep — LessonData → the guided evening prep.
 *
 * The phone prep is not the five tools shrunk to a phone. It is a ~17 minute
 * sequence in which the teacher commits to something (an answer, a prediction,
 * a spoken move) before Premo shows its own. This module decides WHAT each step
 * shows; the components in src/components/prep only decide how. Pure, no React,
 * so the selection rules can be tested on their own (npm run check:prep).
 *
 * The rules below come from a five-reviewer comparison with Premo's Social
 * Studies prep (docs/PHONE-PREP-ASSESSMENT.md). The ones easiest to lose:
 *
 *   1. "Do it as a student" is a STUDENT task from the lesson's close, never the
 *      rigor check. The rigor check is a yes/no question about students.
 *   2. Crux focus means the crux and what feeds it — but only the feeder's
 *      failures, the ones that would leave the crux nothing to work on.
 *   3. Commit-before-reveal: the concrete scene shows BEFORE the teacher speaks;
 *      criteria check what a move protects and never contain the model wording.
 *   4. What is rehearsed is what goes to class: the In-class card reuses the
 *      rehearsed say lines verbatim.
 *   5. Show what the lesson data already has before asking generation for more:
 *      the mathematical purpose, the crux setup, listen-for questions, frames.
 */

import type {
  Activity,
  DecisionScenario,
  KeyVocabularyTerm,
  LessonData,
  MlrRef,
  ScenarioType,
  SentenceFrame,
  TeacherMove,
  ThinkingPattern,
} from '../types.ts';
import { bandLevels, type ProficiencyBand } from '../eld/types.ts';
import { DRAFT_COOL_DOWNS, type CoolDown } from './draftCoolDowns.ts';

// ---------------------------------------------------------------------------
// Steps
// ---------------------------------------------------------------------------

export type StepKey = 'orient' | 'student' | 'predict' | 'rehearse' | 'adjust' | 'carry';

export interface PrepStep {
  key: StepKey;
  name: string;
  minutes: number;
  /** Which of the five tools the step draws on — shown so the Library is findable. */
  tool: string;
  /** What the teacher does. Shown as "You read", "You write"... */
  verb: string;
  lede: string;
  /** Steps that centre on the crux get the crux chip. */
  crux: boolean;
}

/** Prep budget the clock is measured against. */
export const PREP_BUDGET_MINUTES = 20;

/**
 * Step minutes are worked out from what the step actually shows, so a lesson
 * with more scenarios or a class with more WIDA levels says so. Reading speed
 * is a tired adult on a phone; the extra is the writing or speaking the step
 * asks for. These are reading-load estimates, not timings of a real teacher.
 */
const READ_WPM = 180;
const DOING_MINUTES: Record<StepKey, number> = { orient: 0, student: 2, predict: 1, rehearse: 0, adjust: 0, carry: 0.5 };
/** Saying a move aloud and checking it, per scenario. */
const SAY_MINUTES = 0.5;

/** Most scenarios rehearsed aloud in one sitting. Premo's design settles on six. */
export const MAX_REHEARSAL = 6;

/**
 * Per-activity rehearsal quotas. The crux gets most of the six. The feeder gets
 * only failures that would starve the crux. A high-language-demand activity
 * after the crux is in the pool BECAUSE of its language demand, so it gets one
 * place and that place goes to a language scenario when there is one.
 */
const REHEARSAL_QUOTA: Record<FocusRole, number> = { crux: 3, feeder: 2, after: 1 };

/** Scenario types that are failures — the ones a feeder can pass on to the crux. */
const FAILURE_TYPES: ScenarioType[] = ['common-error', 'partial-understanding', 'productive-struggle'];

// ---------------------------------------------------------------------------
// Model types
// ---------------------------------------------------------------------------

export type FocusRole = 'crux' | 'feeder' | 'after';

export interface PrepActivity {
  id: string;
  /** "Warm-Up", "Activity 1"... or the id when the title carries no slot. */
  label: string;
  title: string;
  /** The activity's role or slot, as a short label. */
  role: string;
  /** Start offset from the top of class, "0:10". Null when durations can't be read. */
  start: string | null;
  minutes: number | null;
  isCrux: boolean;
  focus: FocusRole | null;
  demand: Activity['language_demand'];
  /** One observation to watch for, for the Orient timeline. */
  watchFor: string | null;
  /** The lesson marks it optional. Known only for a hand-written lesson. */
  optional: boolean;
  /** What the teacher has to prepare for this activity, from the routine selector. */
  prep: string | null;
  /** How the language works in this activity, from the ELSF layer. */
  language: {
    receptive: string;
    productive: string;
    interactive: string;
    bridge: string;
    homeLanguage: string | null;
  } | null;
  /** The generated activity, for the detail sheet. Null for a Unit 3 lesson, which carries `im`. */
  source: Activity | null;
  /** IM's own notes for the activity (Unit 3 lessons). Typed loosely to keep this module free of the u3 model. */
  im?: unknown;
  /** IM's language routines for the activity and where they sit (Unit 3 lessons). */
  routineLine?: string;
}

/**
 * What a hand-written lesson carries beyond LessonData, as `lesson.prep`.
 *
 * LessonData was shaped for the five reference tools. A prep written to the
 * Social Studies standard (premo-ssa/docs/GENERATION-PROMPT.md) needs a few
 * things those tools never did: which six moments to rehearse and in what
 * order, what a good move protects in each, what the teacher predicts and what
 * it means when the count goes the wrong way, and the line that opens the crux.
 * A generated lesson has no `prep`; everything then falls back to the rules in
 * this file.
 */
export interface AuthoredPrep {
  /** `draft` until a person has checked the file against the lesson. */
  status: 'draft' | 'reviewed';
  source?: string;
  /** The thing students make that the crux then tests, named once and reused. */
  object?: string;
  /** Activity ids the lesson marks optional. */
  optional?: string[];
  /** What to have ready at the crux. */
  setup?: string;
  predict?: { context: string; question: string; countQuestion: string; countUnit: string; tell: string };
  /** Scenario ids ("4.2:0"), in the order the lesson runs. */
  rehearse?: string[];
  /** Per scenario id: what a good response protects. Never the model wording. */
  criteria?: Record<string, string[]>;
  /** Per scenario id: did the lesson anticipate this moment, or did Premo? Unlisted = Premo. */
  sources?: Record<string, 'lesson' | 'premo'>;
  inClass?: { launch: string; launchSource?: 'lesson' | 'premo'; scenarioIds: string[] };
  /** For the reviewer. A teacher never sees these. */
  reviewNotes?: string[];
}

export type PrepLesson = LessonData & { prep?: AuthoredPrep };

export type PatternKind = 'error' | 'almost' | 'build' | 'stretch' | 'lang';

export interface PrepPattern {
  activityId: string;
  kind: PatternKind;
  kindLabel: string;
  /** The generator's own frequency claim, in its words, so Most/Some/Few can be checked against it. */
  frequencyLabel: string;
  label: string;
  description: string;
  move: string;
  mll: boolean;
  mlr?: MlrRef;
}

export interface BandMove {
  band: ProficiencyBand;
  say: string | null;
  move: string;
  nonverbal: string | null;
  avoid: string | null;
}

export interface PrepScenario {
  /** Stable within a lesson: "<activity>:<index in decision_guide>". */
  id: string;
  activityId: string;
  focus: FocusRole;
  type: ScenarioType;
  typeLabel: string;
  /** The category, as a heading. */
  notice: string;
  /**
   * The concrete moment. Shown BEFORE the teacher speaks — it is what they are responding to.
   * Empty for a hand-written lesson, where `notice` already is the moment.
   */
  scene: string;
  /** What is going on underneath. Hand-written lessons only; shown after the teacher has spoken. */
  means: string | null;
  /** Whether the lesson anticipated this moment. Null for a generated lesson, which cannot say. */
  source: 'lesson' | 'premo' | null;
  mll: boolean;
  /** Present for whole-class scenarios. */
  flat: (TeacherMove & { say: string | null }) | null;
  /** Present for MLL scenarios: one move per planning band, all bands. */
  byBand: BandMove[] | null;
  /** What to check a spoken response against. Never contains the model wording. */
  criteria: string[];
  mlr?: MlrRef;
  /** The IM routine the moment runs inside, by IM's name (Unit 3 lessons). Opens IM's definition. */
  routine?: string;
  /** For running the crux's language routine: the steps, in order. */
  runSheet?: { step: string; minutes?: number }[];
}

export interface InClassLine {
  see: string;
  /** Verbatim from rehearsal. Band-labelled when the move differs by level. */
  say: { label: string | null; text: string }[];
  avoid: string | null;
}

export interface PrepModel {
  heading: string;
  /** Hand-written to the prep standard, and whether a person has checked it. Null when generated. */
  authored: { status: 'draft' | 'reviewed'; source: string | null } | null;
  /** IM's language goal for the lesson and the language use the unit names it for (Unit 3 lessons). */
  languageGoal?: { text: string; uses: string[] };
  /** The spoken look-for on "Do it as a student", in the lesson's own words. */
  saidLookFor?: string;
  /** Wording for the cuts section, when it lists cuts rather than swaps. */
  cutWords?: { heading: string; note: string; summary: string };
  /** The crux activity's student task, as IM prints it (Unit 3 lessons). */
  predictTask?: string[];
  /** The teacher's prediction, when the lesson supplies one. */
  predict: AuthoredPrep['predict'] | null;
  /** "6.2.1" style code for the app bar. */
  code: string;
  /** "Grade 6 · Unit 2". */
  gradeUnit: string;
  totalTime: string;
  destination: string;
  /** The mathematical idea the lesson exists for. Correct where the rigor check may not be. */
  idea: string;
  arc: string;
  activities: PrepActivity[];
  crux: PrepActivity | null;
  steps: PrepStep[];
  estimateMinutes: number;
  proof: {
    /** How the lesson closes, verbatim. Written to the teacher; the student question is inside it. */
    closing: string | null;
    /** The close split around its question, when it has one. See splitClosing. */
    parts: { setup: string; question: string; after: string } | null;
    /**
     * A cool-down for this lesson, when there is one. A student task with a
     * checkable answer; the step uses it in place of the close.
     */
    coolDown: CoolDown | null;
    /** Look-fors a written or spoken answer can actually show: the cool-down's when there is one. */
    lookFors: string[];
  };
  patterns: PrepPattern[];
  /** Questions to listen for at the crux — observable, and in the room's words. */
  listenFor: string[];
  scenarios: PrepScenario[];
  rigorCheck: string;
  cuts: { id: string; text: string }[];
  neverCut: { text: string; mlr?: MlrRef }[];
  supports: Record<ProficiencyBand, { text: string; frame?: string; stretch?: string; mlr?: MlrRef }>;
  /** Crux frames and what each band does and is reaching for at the crux. */
  language: {
    frames: SentenceFrame[];
    vocabulary: KeyVocabularyTerm[];
    profile: Partial<Record<ProficiencyBand, { does: string; reaching: string }>>;
    /** Where the crux's language support sits in IM's lesson, for a Unit 3 lesson. */
    routineNote?: string;
    /** IM's own English-learner support for the crux, which the band supports sit inside. */
    support?: { routine: string; when: string; domains: string[]; principles: string | null; text: string };
  };
  setup: {
    crux: string | null;
    checklist: string[];
  };
  inClass: {
    /** The line that opens the crux. Hand-written lessons only. */
    launch: string | null;
    /** For a Five Practices crux: the order to share work in. */
    sequence?: string[];
    /** A question for pairs who already have an answer, verbatim. */
    ask: string | null;
    setup: string | null;
    lines: InClassLine[];
  };
}

// ---------------------------------------------------------------------------
// Labels
// ---------------------------------------------------------------------------

// Same badge wording as the Thinking tool, except language-math. "Language
// barrier" framed the lesson's own target language ("for every two squares
// there is one triangle") as a deficit; the app's friction label is neutral.
const PATTERN_KIND: Record<ThinkingPattern['type'], [PatternKind, string]> = {
  misconception: ['error', 'Common error'],
  partial: ['almost', 'Almost there'],
  'on-track': ['build', 'Build on this'],
  extension: ['stretch', 'Ready to stretch'],
  'language-math': ['lang', 'Language + math'],
};

// The generator's frequency, unchanged. The Thinking tool's planning labels
// ("Plan for this") stamped error language onto on-track patterns and made the
// teacher's Most/Some/Few prediction impossible to check.
const FREQUENCY_LABEL: Record<ThinkingPattern['frequency'], string> = {
  'most students': 'Most students',
  'some students': 'Some students',
  'watch for this': 'A few students',
};

// Same wording as the Moves tool.
const SCENARIO_LABEL: Record<ScenarioType, string> = {
  'common-error': 'Common error',
  'productive-insight': 'Productive insight',
  'on-track': 'On track',
  'partial-understanding': 'Partial understanding',
  'productive-struggle': 'Productive struggle',
  'routine-breakdown': 'Routine breaking down',
  'run-routine': 'Running the routine',
  'which-work-first': 'Who shares first',
};

// Rehearsal favours the moments most likely to derail the crux.
const SCENARIO_PRIORITY: ScenarioType[] = [
  'common-error',
  'partial-understanding',
  'productive-struggle',
  'productive-insight',
  'on-track',
];

const PATTERN_PRIORITY: ThinkingPattern['type'][] = [
  'misconception',
  'partial',
  'language-math',
  'extension',
  'on-track',
];

/** A band is named by the WIDA levels it covers, never by its key. See eld/types.ts. */
export function bandLabel(band: ProficiencyBand): string {
  const levels = bandLevels(band);
  return `Levels ${levels[0]}–${levels[levels.length - 1]}`;
}

export const BANDS: readonly ProficiencyBand[] = ['emerging', 'developing', 'expanding'];

// Look-fors about building a display can't be shown in a written or spoken
// answer, so they are left out of "Do it as a student".
const NOT_SHOWABLE_IN_AN_ANSWER = /\b(display|poster|visual|arrange|construct|build|chart paper)/i;

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** "~10 min", "15 minutes", "10-12 min" → 10 / 15 / 10. Null when unreadable. */
export function parseMinutes(duration: string | undefined | null): number | null {
  if (!duration) return null;
  const m = /(\d+)/.exec(duration);
  return m ? Number(m[1]) : null;
}

export function clock(minutes: number): string {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
}

function activityLabel(a: Pick<Activity, 'id' | 'title'>): string {
  const m = a.title.match(/^(Warm-Up|Activity\s+\d+|Lesson Synthesis|Cool-Down|Synthesis)/i);
  return m ? m[1] : a.id;
}

function firstSentence(text: string): string {
  const t = text.trim();
  const m = /^(.+?[.!?])(\s|$)/.exec(t);
  return (m ? m[1] : t).trim();
}

// Generation sometimes fills a field it has nothing for with a placeholder.
// Shown to a teacher, "n/a" reads as content: a move to make, a line to avoid.
const PLACEHOLDER = /^(n\/?a|none|null|tbd|-+|—)\.?$/i;

function present(s: string | null | undefined): s is string {
  return typeof s === 'string' && s.trim().length > 0 && !PLACEHOLDER.test(s.trim());
}

/** "Grade 7" / "Unit 6" / "Lesson 22" → "7" / "6" / "22". Analyses write either form. */
export function metaNumber(s: string | number | null | undefined): string {
  return String(s ?? '').replace(/^\s*(grade|unit|lesson)\s*/i, '').trim();
}

function words(...parts: (string | null | undefined)[]): number {
  return parts.filter(present).join(' ').split(/\s+/).filter(Boolean).length;
}

/**
 * The lesson's close is written to the teacher: what to display, the question
 * to ask, then what to draw out — which is usually the answer. "Do it as a
 * student" needs only the question, and the rest must wait until the teacher
 * has answered. Null when the close has no question to lift out; the step then
 * shows it whole and says who it was written for.
 */
export function splitClosing(prompt: string | null | undefined): { setup: string; question: string; after: string } | null {
  if (!present(prompt)) return null;
  const m = /\b[Aa]sk(?:ing)?\b[^:?.]{0,40}:\s*['"‘“]?([^?]+\?)['"’”]?\s*/.exec(prompt);
  if (!m) return null;
  const setup = prompt
    .slice(0, m.index)
    .trim()
    .replace(/[\s,;:]*\b(and|then)?\s*$/i, '')
    .replace(/[.]$/, '');
  return { setup: setup ? `${setup}.` : '', question: m[1].trim(), after: prompt.slice(m.index + m[0].length).trim() };
}

function dedupe(items: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of items) {
    const key = raw.trim().toLowerCase().replace(/[.\s]+$/, '');
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(raw.trim());
  }
  return out;
}

/** Say lines are spoken: show them in quotation marks, once. */
export function quoted(s: string | null | undefined): string | null {
  if (!present(s)) return null;
  const t = s.trim();
  if (/^["“'‘]/.test(t) && /["”'’]$/.test(t)) return t.replace(/^['‘]/, '“').replace(/['’]$/, '”').replace(/^"/, '“').replace(/"$/, '”');
  return `“${t}”`;
}

// ---------------------------------------------------------------------------
// Focus: the crux, what feeds it, and demanding work after it
// ---------------------------------------------------------------------------

/**
 * The crux is the activity flagged `is_crux`; failing that, the first whose
 * role is Crux; failing that, none — and the prep says so rather than guessing.
 */
export function findCruxIndex(activities: Activity[]): number {
  const flagged = activities.findIndex((a) => a.is_crux);
  if (flagged >= 0) return flagged;
  return activities.findIndex((a) => a.function === 'Crux');
}

export function focusRoles(activities: Activity[]): (FocusRole | null)[] {
  const crux = findCruxIndex(activities);
  return activities.map((a, i) => {
    if (crux < 0) return null;
    if (i === crux) return 'crux';
    if (i === crux - 1) return 'feeder';
    if (i > crux && a.language_demand === 'high') return 'after';
    return null;
  });
}

// ---------------------------------------------------------------------------
// Rehearsal
// ---------------------------------------------------------------------------

/**
 * What to check a spoken move against. Premo's Social Studies checks are
 * authored; DSST's lessons carry no criteria, so these are fixed checks keyed
 * to the scenario type — what a good move PROTECTS, never what it says — plus
 * every distinct avoid line the lesson gives. An earlier version copied the
 * move's first sentence, which checked logistics and leaked the model answer.
 */
export function criteriaFor(s: DecisionScenario, bands: readonly ProficiencyBand[]): string[] {
  const out: string[] = [];
  if (FAILURE_TYPES.includes(s.scenario_type)) {
    out.push('Sent them back to the work in front of them with a question');
    out.push(
      s.scenario_type === 'productive-struggle'
        ? 'Kept the struggle: offered a support, not the answer'
        : 'Left the fixing to the student',
    );
  } else {
    out.push('Made their idea visible to others instead of only praising it');
    out.push('Pushed it one step further, toward the crux idea');
  }
  if (s.is_mll || !s.flat_move?.move) out.push('Kept the same task for every level; only the language support changed');
  out.push(...avoidLines(s, bands).map((a) => `Steered clear of: ${lowerFirst(firstSentence(a))}`));
  return out;
}

function avoidLines(s: DecisionScenario, bands: readonly ProficiencyBand[]): string[] {
  if (s.flat_move && present(s.flat_move.move)) return present(s.flat_move.avoid) ? [s.flat_move.avoid] : [];
  if (!s.proficiency_moves) return [];
  const use = bands.length ? bands : BANDS;
  return dedupe(use.map((b) => s.proficiency_moves![b]?.avoid).filter(present));
}

function lowerFirst(s: string): string {
  return /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s;
}

function hasUsableMove(s: DecisionScenario): boolean {
  if (s.flat_move && present(s.flat_move.move)) return true;
  return !!s.proficiency_moves && BANDS.some((b) => present(s.proficiency_moves![b]?.move));
}

function eligible(s: DecisionScenario, focus: FocusRole): boolean {
  if (!hasUsableMove(s)) return false;
  // A feeder's insights don't threaten the crux; its failures do.
  if (focus === 'feeder') return FAILURE_TYPES.includes(s.scenario_type);
  return true;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

const STEP_BASE: Omit<PrepStep, 'lede'>[] = [
  { key: 'orient', name: 'Orient', minutes: 2, tool: 'Quick Read', verb: 'Read', crux: false },
  { key: 'student', name: 'Do it as a student', minutes: 3, tool: 'Cool-down', verb: 'Write', crux: false },
  { key: 'predict', name: 'Predict the crux', minutes: 3, tool: 'Thinking', verb: 'Write', crux: true },
  { key: 'rehearse', name: 'Rehearse', minutes: 6, tool: 'Moves', verb: 'Say aloud', crux: true },
  { key: 'adjust', name: 'Adjust', minutes: 2, tool: 'Adapt', verb: 'Pick', crux: false },
  { key: 'carry', name: 'Carry it', minutes: 1, tool: 'Quick Read', verb: 'Share', crux: false },
];

/**
 * @param bands the class ELD profile. Shapes the criteria and the In-class
 *              lines; the components filter supports by band themselves.
 */
export function buildPrepModel(lesson: PrepLesson, bands: readonly ProficiencyBand[] = []): PrepModel {
  const acts = lesson.activities ?? [];
  const authored = lesson.prep ?? null;
  const roles = focusRoles(acts);
  const cruxIdx = findCruxIndex(acts);
  const useBands = bands.length ? BANDS.filter((b) => bands.includes(b)) : BANDS;

  const tilesById = new Map((lesson.wristband?.activities ?? []).map((w) => [w.activity_id, w]));
  const selById = new Map((lesson.selection?.activities ?? []).map((s) => [s.activity_id, s]));
  const elsfById = new Map((lesson.elsf_inference?.activities ?? []).map((e) => [e.activity_id, e]));
  const thinkById = new Map((lesson.anticipated_thinking?.activities ?? []).map((t) => [t.activity_id, t]));

  // Timeline: start offsets accumulate only while every duration is readable.
  let t = 0;
  let timed = true;
  const activities: PrepActivity[] = acts.map((a, i) => {
    const minutes = parseMinutes(a.duration);
    const start = timed ? clock(t) : null;
    if (minutes == null) timed = false;
    else t += minutes;
    const tile = tilesById.get(a.id)?.tiles?.[0];
    const e = elsfById.get(a.id);
    return {
      id: a.id,
      label: activityLabel(a),
      title: a.title,
      role: a.function,
      start,
      minutes,
      isCrux: i === cruxIdx,
      focus: roles[i],
      demand: a.language_demand,
      watchFor: tile?.observation_short ?? a.friction_points?.[0]?.description ?? null,
      optional: !!authored?.optional?.includes(a.id),
      prep: selById.get(a.id)?.teacher_prep ?? (i === cruxIdx ? authored?.setup ?? null : null),
      language: e
        ? {
            receptive: e.language_demands.receptive,
            productive: e.language_demands.productive,
            interactive: e.language_demands.interactive,
            bridge: e.language_demands.everyday_to_academic_bridge,
            homeLanguage: e.functional_language?.l1_bridge ?? null,
          }
        : null,
      source: a,
    };
  });
  const crux = cruxIdx >= 0 ? activities[cruxIdx] : null;
  const focusOf = (id: string) => activities.find((a) => a.id === id)?.focus ?? null;
  const order = (id: string) => activities.findIndex((a) => a.id === id);

  // --- Step 2: a student task from the lesson's close ---
  const g = lesson.adaptation_guardrails;
  const code = [lesson.meta.grade, lesson.meta.unit, lesson.meta.lesson_number].map(metaNumber).filter(present).join('.');
  const coolDown = DRAFT_COOL_DOWNS[code] ?? null;
  const proof = {
    closing: lesson.lesson_synthesis?.prompt || null,
    parts: splitClosing(lesson.lesson_synthesis?.prompt),
    coolDown,
    lookFors: coolDown
      ? coolDown.lookFors
      : dedupe([...(lesson.wristband?.top_signals ?? []), ...(crux?.source?.success_signals ?? [])])
          .filter((s) => !NOT_SHOWABLE_IN_AN_ANSWER.test(s))
          .slice(0, 4),
  };


  // --- Step 3: patterns at the crux and the activity that feeds it ---
  // MLL-specific patterns stay IN. DSST's generation tags patterns MLL-specific
  // when language is part of the cause, not when only MLLs show them — the
  // sample lesson's main crux misconception ("most students") carries the tag.
  const patterns: PrepPattern[] = [];
  for (const ta of lesson.anticipated_thinking?.activities ?? []) {
    const f = focusOf(ta.activity_id);
    if (f !== 'crux' && f !== 'feeder') continue;
    for (const p of ta.patterns ?? []) {
      const [kind, kindLabel] = PATTERN_KIND[p.type] ?? PATTERN_KIND['on-track'];
      patterns.push({
        activityId: ta.activity_id,
        kind,
        kindLabel,
        frequencyLabel: FREQUENCY_LABEL[p.frequency] ?? '',
        label: p.label,
        description: p.description,
        move: p.move,
        mll: p.is_mll_specific,
        mlr: p.mlr,
      });
    }
  }
  // Crux first: the teacher has just predicted the crux, so its patterns are
  // the answer. The activity that sets it up follows.
  const cruxFirst = (id: string) => (focusOf(id) === 'crux' ? 0 : 1);
  patterns.sort(
    (a, b) =>
      cruxFirst(a.activityId) - cruxFirst(b.activityId) ||
      PATTERN_PRIORITY.indexOf(rawType(a.kind)) - PATTERN_PRIORITY.indexOf(rawType(b.kind)),
  );
  const listenFor = crux ? thinkById.get(crux.id)?.questions_to_listen_for ?? [] : [];

  // --- Step 4: scenarios to rehearse ---
  const toScenario = (activityId: string, idx: number, sc: DecisionScenario, f: FocusRole): PrepScenario => {
    const id = `${activityId}:${idx}`;
    const flatOk = !!sc.flat_move && present(sc.flat_move.move);
    return {
      id,
      activityId,
      focus: f,
      type: sc.scenario_type,
      typeLabel: SCENARIO_LABEL[sc.scenario_type] ?? 'Common error',
      notice: sc.label,
      // A hand-written label is the moment itself; the interpretation waits.
      scene: authored ? '' : sc.interpretation,
      means: authored ? sc.interpretation : null,
      source: authored ? authored.sources?.[id] ?? 'premo' : null,
      mll: sc.is_mll,
      flat: flatOk ? { ...sc.flat_move!, say: quoted(sc.flat_move!.say) } : null,
      byBand:
        !flatOk && sc.proficiency_moves
          ? BANDS.map((b) => {
              const m = sc.proficiency_moves![b];
              return {
                band: b,
                say: quoted(m?.say),
                move: m?.move ?? '',
                nonverbal: present(m?.nonverbal) ? m!.nonverbal : null,
                avoid: present(m?.avoid) ? m!.avoid : null,
              };
            })
          : null,
      criteria: authored?.criteria?.[id] ?? criteriaFor(sc, bands),
      mlr: sc.mlr,
    };
  };
  const scenarioById = (id: string): PrepScenario | null => {
    const cut = id.lastIndexOf(':');
    const activityId = id.slice(0, cut);
    const idx = Number(id.slice(cut + 1));
    const sc = lesson.decision_guide?.activities.find((d) => d.activity_id === activityId)?.scenarios?.[idx];
    return sc && hasUsableMove(sc) ? toScenario(activityId, idx, sc, focusOf(activityId) ?? 'crux') : null;
  };

  let scenarios: PrepScenario[];
  if (authored?.rehearse) {
    // The author chose the moments and their order. No quotas, no cap.
    scenarios = authored.rehearse.map(scenarioById).filter((x): x is PrepScenario => x !== null);
  } else {
    const candidates: PrepScenario[] = [];
    for (const da of lesson.decision_guide?.activities ?? []) {
      const f = focusOf(da.activity_id);
      if (!f) continue;
      const ranked = (da.scenarios ?? [])
        .map((sc, idx) => ({ sc, idx }))
        .filter(({ sc }) => eligible(sc, f))
        .sort(
          (a, b) =>
            // After the crux, the place goes to a language scenario first.
            (f === 'after' ? Number(b.sc.is_mll) - Number(a.sc.is_mll) : 0) ||
            SCENARIO_PRIORITY.indexOf(a.sc.scenario_type) - SCENARIO_PRIORITY.indexOf(b.sc.scenario_type),
        )
        .slice(0, REHEARSAL_QUOTA[f]);
      for (const { sc, idx } of ranked) candidates.push(toScenario(da.activity_id, idx, sc, f));
    }
    // Over the cap, the crux keeps its places first, then the feeder.
    const rank: Record<FocusRole, number> = { crux: 0, feeder: 1, after: 2 };
    scenarios = [...candidates]
      .sort((a, b) => rank[a.focus] - rank[b.focus])
      .slice(0, MAX_REHEARSAL)
      .sort(
        (a, b) =>
          order(a.activityId) - order(b.activityId) ||
          SCENARIO_PRIORITY.indexOf(a.type) - SCENARIO_PRIORITY.indexOf(b.type),
      );
  }

  // --- Step 5 ---
  const cuts = (g?.safe_to_change ?? []).map((text, i) => ({ id: `cut-${i}`, text }));
  const neverCut = (g?.do_not_remove ?? []).map((d) => ({ text: d.text, mlr: d.mlr }));
  const supports = {
    emerging: g?.by_proficiency?.emerging ?? { text: '' },
    developing: g?.by_proficiency?.developing ?? { text: '' },
    expanding: g?.by_proficiency?.expanding ?? { text: '' },
  };
  const profile: PrepModel['language']['profile'] = {};
  for (const p of (crux && elsfById.get(crux.id)?.learner_profile) || []) {
    profile[p.band] = { does: p.sentence_does, reaching: p.sentence_reaching };
  }
  const language = {
    frames: (crux && thinkById.get(crux.id)?.sentence_frames) || [],
    vocabulary: lesson.key_vocabulary ?? [],
    profile,
  };

  // --- Setup and the In-class card ---
  const setup = { crux: crux?.prep ?? null, checklist: lesson.wristband?.preflight ?? [] };
  // What is rehearsed is what goes to class: an author names three of the six.
  const forClass = authored?.inClass
    ? authored.inClass.scenarioIds.map((id) => scenarios.find((x) => x.id === id)).filter((x): x is PrepScenario => !!x)
    : scenarios.filter((x) => x.focus === 'crux').slice(0, 3);
  const lines: InClassLine[] = forClass
    .map((s) => {
      if (s.flat) return { see: s.notice, say: s.flat.say ? [{ label: null, text: s.flat.say }] : [], avoid: s.flat.avoid || null };
      const shown = (s.byBand ?? []).filter((m) => useBands.includes(m.band) && m.say);
      return {
        see: s.notice,
        say: shown.map((m) => ({ label: bandLabel(m.band), text: m.say! })),
        avoid: shown.find((m) => m.avoid)?.avoid ?? null,
      };
    })
    .filter((l) => l.say.length > 0);
  const inClass = { launch: quoted(authored?.inClass?.launch), ask: listenFor[0] ?? null, setup: setup.crux, lines };

  // --- Steps, with ledes that name this lesson's crux ---
  const cruxName = crux ? activityName(crux) : 'the crux';
  const feeder = activities.find((a) => a.focus === 'feeder');
  const atCrux = scenarios.filter((s) => s.focus === 'crux').length;
  const ledes: Record<StepKey, string> = {
    orient: 'The destination, the idea underneath it, and one thing to watch for in each activity. Tap any activity for detail.',
    student:
      coolDown
        ? 'Do the cool-down the way a strong student would. Where it gets hard for you is where it gets hard for them.'
        : 'Answer the question the lesson closes on, the way a strong student would. Where it gets hard for you is where it gets hard for them.',
    predict: crux
      ? `${cruxName} is the crux${feeder ? `, and ${activityName(feeder)} sets it up` : ''}. Predict what your students will do before Premo shows its patterns.`
      : 'Predict what your students will do at the hardest point of the lesson.',
    rehearse: scenarios.length
      ? `${scenarios.length} moments: ${atCrux} at the crux${scenarios.length > atCrux ? ', the rest where it can go wrong before or after' : ''}. Read the moment, say your move out loud, then check it.`
      : 'Read the moment, say your move out loud, then check it.',
    adjust: 'Only if you need it. Pick what to change for this class. The idea the lesson exists for stays pinned.',
    carry: 'Your prep, packaged for tomorrow and for your coach.',
  };
  // What each step puts in front of the teacher, in words. Folded detail (the
  // activity sheets, "The full move") is not counted: it is optional reading.
  const shown: Record<StepKey, number> = {
    orient: words(lesson.destination, g?.mathematical_purpose, ...activities.flatMap((a) => [a.title, a.watchFor])),
    student: coolDown
      ? words(...coolDown.task, ...coolDown.strongAnswer, ...coolDown.lookFors)
      : words(proof.closing, ...proof.lookFors),
    predict: words(
      authored?.predict ? authored.predict.context : crux?.source?.learning_target,
      setup.crux,
      ...patterns.flatMap((p) => [p.label, p.description]),
      ...listenFor,
    ),
    rehearse: scenarios.reduce(
      (n, sc) =>
        n +
        words(sc.notice, sc.scene, sc.means, ...sc.criteria, sc.flat?.say, sc.flat?.avoid) +
        (sc.byBand ?? [])
          .filter((b) => useBands.includes(b.band))
          .reduce((k, b) => k + words(b.say, b.nonverbal, b.avoid), 0),
      0,
    ),
    adjust: words(
      g?.mathematical_purpose,
      g?.rigor_check,
      ...cuts.map((c) => c.text),
      ...neverCut.map((c) => c.text),
      ...language.frames.map((f) => f.frame),
      ...useBands.flatMap((b) => [supports[b].text, profile[b]?.does, profile[b]?.reaching]),
      ...language.vocabulary.flatMap((v) => [v.term, v.definition]),
    ),
    carry: words(setup.crux, ...setup.checklist),
  };
  const steps = STEP_BASE.map((s) => ({
    ...s,
    minutes: Math.max(
      1,
      Math.round(shown[s.key] / READ_WPM + DOING_MINUTES[s.key] + (s.key === 'rehearse' ? scenarios.length * SAY_MINUTES : 0)),
    ),
    lede: ledes[s.key],
  }));

  const m = lesson.meta;
  return {
    heading: m.lesson_title,
    authored: authored ? { status: authored.status, source: authored.source ?? null } : null,
    predict: authored?.predict ?? null,
    code,
    gradeUnit: `Grade ${metaNumber(m.grade)} · Unit ${metaNumber(m.unit)}`,
    totalTime: m.total_time,
    destination: lesson.destination,
    idea: g?.mathematical_purpose ?? '',
    arc: lesson.wristband?.arc_one_line || lesson.arc_statement,
    activities,
    crux,
    steps,
    estimateMinutes: steps.reduce((n, s) => n + s.minutes, 0),
    proof,
    patterns,
    listenFor,
    scenarios,
    rigorCheck: g?.rigor_check ?? '',
    cuts,
    neverCut,
    supports,
    language,
    setup,
    inClass,
  };
}

function rawType(kind: PatternKind): ThinkingPattern['type'] {
  return (Object.keys(PATTERN_KIND) as ThinkingPattern['type'][]).find((k) => PATTERN_KIND[k][0] === kind)!;
}

/** "Activity 2 (2.3)" when the title carries a slot, else the title: “The Teacher’s Collection” (1.2). */
export function activityName(a: Pick<PrepActivity, 'id' | 'label' | 'title'>): string {
  if (a.label !== a.id) return `${a.label} (${a.id})`;
  return `“${a.title}” (${a.id})`;
}
