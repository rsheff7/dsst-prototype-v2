/**
 * v1.3.0 lesson content (DSST Dec 4 edits): content/u3/v13/<code>.json, built by
 * scripts/build-v13-content.ts from the lesson's IM, Premo and plan layers plus the
 * authored fields in content/u3/v13/authored/<code>.json. Read-only lesson content:
 * the teacher's own work is PlanState (src/types/plan.ts), never this.
 *
 * Fields typed Verbatim are IM's words, copied by the script; everything else is Premo's.
 */
import type { Verbatim } from './types';

/** #12: which version of an exemplar the teacher sees. */
export type ExemplarPath = 'im' | 'generated' | 'fallback';

export interface V13Exemplar {
  /** IM's response, verbatim (the correct answer and IM's reasoning). */
  imResponse: Verbatim[];
  /** "A Strong Sentence": the answer in the language demands and the sentence frame. Null on the fallback path. */
  strongSentence: string | null;
  path: ExemplarPath;
  /** Fallback only: the blank frame and the reflection question. */
  frame?: string;
  reflection?: string;
  /** What the gate found, for the build notes. */
  gate: { imUsesFrame: boolean; imUsesDemands: boolean; words: number | null; frameOk: boolean | null; mathChecked: boolean | null };
}

export interface V13Pair {
  error: string;
  bpq: string;
}

export interface V13Activity {
  /** Step 1 and 4E: what students should walk away with after this activity. */
  stamp: string;
  /** 4A. Null until the activity's cards are built ("being updated"). */
  exemplar: V13Exemplar | null;
  /** 4A: strategies to look for, drawn from IM's narrative and responses. */
  strategies: string[];
  /** 4B, 4F: Premo's anticipated errors/misconceptions, each with its back pocket question. */
  pairs: V13Pair[];
  /** 4C: what to listen for after each read. */
  reads: { r1: string; r2: string; r3: string } | null;
  /** 4D: Premo's plan for monitoring. */
  monitor: { directionsCfs: string; grouping: string; strategies: string } | null;
  /** 4E: prompts and connecting questions, and the stamp(s). */
  synthesis: { prompts: string[]; stamps: string[] } | null;
  /** 4F Option 2: Premo's suggested response to each error in `pairs`, same order. */
  responses: string[];
}

export interface V13Lesson {
  code: string;
  status: 'draft' | 'reviewed';
  /** True when every new card has content; false shows "being updated" on the cards that don't. */
  complete: boolean;
  /** IM's teacher-facing Learning Goals, verbatim (#6). */
  learningGoals: Verbatim[];
  /** #9: Premo's CLO, blending IM's Learning Goals with the Language Demands. */
  clo: { content: string; language: string };
  /** #8: 1–2 sentence frames aimed at WIDA levels 3–4. */
  frames: string[];
  /** #2: IM's lesson synthesis, verbatim. */
  lessonSynthesis: Verbatim[];
  /** #3, #11, #12. `type` is DSST's cool-down category, null until DSST supplies the list. */
  coolDown: { minutes: number | null; type: string | null; exemplar: V13Exemplar | null };
  activities: Record<string, V13Activity>;
}
