/**
 * The teacher's plan for one lesson: everything the teacher types, ticks or reveals in the
 * planning view (/plan/<code>). Per user and editable. Lesson content (IM, Premo and plan
 * layers, content/u3/*) is separate and read-only: nothing here is ever written into it.
 *
 * Saved through src/lib/persistence/planStore.ts (localStorage now; Neil's `plans.state`
 * column later). `schemaVersion` 2 is v1.3.0; `migrateV1toV2` in planStore loads v1 plans.
 * Field paths here are meant to generate the server's allowlist (Phase 1 Technical Design §2.3).
 */
import type { WidaLevel } from '@/lib/eld/types';

export const PLAN_SCHEMA_VERSION = 2 as const;

/** The planning steps, by stable key. `record` (the planning record) is the final step. */
export const STEP_KEYS = ['endGoal', 'clo', 'coolDown', 'activities', 'lessonSynthesis', 'record'] as const;
export type StepKey = (typeof STEP_KEYS)[number];

/** The cards for each chosen activity in Step 4, in order. */
export const ACT_CARDS = ['4A', '4B', '4C', '4D', '4E', '4F'] as const;
export type ActCard = (typeof ACT_CARDS)[number];
/** Completion keys: the steps, plus `act.4A` … `act.4F` (any activity's card done counts per activity: see `ActPlan.done`). */
export type CompletionKey = StepKey | `act.${ActCard}`;

export type PlanView = 'home' | 'step' | 'incl';

/** A misconception the teacher anticipates, with the back pocket question they'd ask (4B). */
export interface MisconceptionRow {
  error: string;
  bpq: string;
}

/** The teacher's work on one chosen activity (Step 4, cards 4A–4F). */
export interface ActPlan {
  /** 4A: the teacher's exemplar response, using the sentence frame. */
  exemplar: string;
  /** 4A: 1–2 strategies students might use. */
  strategies: string;
  /** 4B: anticipated errors/misconceptions with back pocket questions. */
  misconceptions: MisconceptionRow[];
  /** 4C: what the teacher wants to hear after each read. */
  reads: { r1: string; r2: string; r3: string };
  /** 4C: the optional 3 Reads script (v1.2.0's R2 script on the Three Reads card, moved). */
  launchScript: string;
  /** 4D: directions and criteria for success, grouping, strategies to monitor. */
  monitor: { directionsCfs: string; grouping: string; strategies: string };
  /** 4D: the optional send-to-work script (v1.2.0's R2 script on the release card, moved). */
  monitorScript: string;
  /** 4E: prompts and connecting questions, and the stamp(s). */
  synthesis: { prompts: string; stamps: string };
  /** 4F Option 2: the teacher's response to each error, in the order the card lists them. */
  rehearsal: { errorRef: string; response: string }[];
  /** Cards the teacher finished for this activity. */
  done: ActCard[];
}

/** When a Premo version was revealed, and whether the teacher had written anything first. */
export interface RevealRecord {
  revealedAt: string;
  withInput: boolean;
}

export interface PlanState {
  schemaVersion: typeof PLAN_SCHEMA_VERSION;
  view: PlanView;
  step: StepKey;
  /** Steps finished, by key (Neil's `completion text[]`). */
  completion: CompletionKey[];
  /** Where Step 4 is: "select", or "<activityId>:<card>" such as "11.3:4B". */
  actCursor: string;
  started: number | null;
  levels: WidaLevel[];
  /** Activities chosen in Step 4; the crux by default. */
  activitiesSelected: string[];
  /** Step 2: the teacher's own CLO. */
  clo: { teacherDraft: string };
  /** Step 3: the teacher's exemplar response to the cool-down. */
  coolDown: { exemplar: string };
  /** The cool-down table cells and any task-table cells the teacher fills, by cell key. */
  cells: Record<string, string>;
  act: Record<string, ActPlan>;
  /** Every Submit-then-reveal opened, by card key (also card-level telemetry later). */
  reveals: Record<string, RevealRecord>;
  /** Kept from v1.2.0: open folds, ticked checks, cards marked hard, lesson synthesis said. */
  shown: Record<string, boolean>;
  ticks: Record<string, boolean>;
  flags: Record<string, boolean>;
  said: Record<string, boolean>;
  /**
   * The teacher's text at the moment they pressed Submit, by reveal key: the unaided first
   * attempt, before Premo's version was seen. Coaches compare it with the final text.
   */
  firstTry: Record<string, string>;
  /** Cards the teacher flagged for their coach, by card key ('clo', 'coolDown', '11.3:4B'…), with an optional question. */
  coachFlags: Record<string, { on: boolean; note: string }>;
  /** Work saved by v1.2.0 that has no place in the new flow, kept so it still prints. */
  legacy?: { cruxSentence?: string; scripts?: Record<string, string> };
}

export const freshAct = (): ActPlan => ({
  exemplar: '',
  strategies: '',
  misconceptions: [
    { error: '', bpq: '' },
    { error: '', bpq: '' },
  ],
  reads: { r1: '', r2: '', r3: '' },
  launchScript: '',
  monitor: { directionsCfs: '', grouping: '', strategies: '' },
  monitorScript: '',
  synthesis: { prompts: '', stamps: '' },
  rehearsal: [],
  done: [],
});

export const freshPlan = (cruxId: string): PlanState => ({
  schemaVersion: PLAN_SCHEMA_VERSION,
  view: 'home',
  step: 'endGoal',
  completion: [],
  actCursor: 'select',
  started: null,
  levels: [],
  activitiesSelected: cruxId ? [cruxId] : [],
  clo: { teacherDraft: '' },
  coolDown: { exemplar: '' },
  cells: {},
  act: {},
  reveals: {},
  firstTry: {},
  coachFlags: {},
  shown: {},
  ticks: {},
  flags: {},
  said: {},
});
