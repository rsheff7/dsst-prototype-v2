/**
 * How Collab lines up Premo Prep's lists with the Premo layer (docs/TOOLS-PLAN-ALIGNMENT.md, R5).
 * One file per lesson in content/u3/collab/. Prep's wording always stays on screen; a matched
 * moment or pattern adds what it means, what to say and what to avoid. Moments and patterns
 * that match nothing in Prep are listed under `more`, so none is dropped without a decision.
 */
import m5 from '../../../content/u3/collab/6.3.5.json';

export interface CollabMatchActivity {
  /** Prep's 4B misconception (v13 pair index) → Premo moment id and pattern index (into premo.patterns). */
  matches: { pair: number; moment: string | null; pattern: number | null; also?: number[] }[];
  // `also`: further patterns that describe the same thinking (shown with it in Thinking).
  /** Prep's 4A strategy (v13 strategy index) → Premo pattern index. */
  strategies: { strategy: number; pattern: number }[];
  /** In the Premo layer but not in Prep: shown in Collab as "More to watch for". */
  more: { moments: string[]; patterns: number[] };
}

export interface CollabMatch {
  code: string;
  status: 'draft' | 'reviewed';
  reviewNotes: string[];
  activities: Record<string, CollabMatchActivity>;
}

const MATCHES: Record<string, CollabMatch> = {
  '6.3.5': m5 as unknown as CollabMatch,
};

export const getCollabMatch = (code: string): CollabMatch | null => MATCHES[code] ?? null;
