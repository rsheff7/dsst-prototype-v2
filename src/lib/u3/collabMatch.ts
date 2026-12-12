/**
 * How Collab lines up Premo Prep's lists with the Premo layer (docs/TOOLS-PLAN-ALIGNMENT.md, R5).
 * One file per lesson in content/u3/collab/. Prep's wording always stays on screen; a matched
 * moment or pattern adds what it means, what to say and what to avoid. Moments and patterns
 * that match nothing in Prep are listed under `more`, so none is dropped without a decision.
 */
import m1 from '../../../content/u3/collab/6.3.1.json';
import m2 from '../../../content/u3/collab/6.3.2.json';
import m3 from '../../../content/u3/collab/6.3.3.json';
import m4 from '../../../content/u3/collab/6.3.4.json';
import m5 from '../../../content/u3/collab/6.3.5.json';
import m6 from '../../../content/u3/collab/6.3.6.json';
import m7 from '../../../content/u3/collab/6.3.7.json';
import m8 from '../../../content/u3/collab/6.3.8.json';
import m9 from '../../../content/u3/collab/6.3.9.json';
import m10 from '../../../content/u3/collab/6.3.10.json';
import m11 from '../../../content/u3/collab/6.3.11.json';
import m12 from '../../../content/u3/collab/6.3.12.json';
import m13 from '../../../content/u3/collab/6.3.13.json';
import m14 from '../../../content/u3/collab/6.3.14.json';
import m15 from '../../../content/u3/collab/6.3.15.json';
import m16 from '../../../content/u3/collab/6.3.16.json';
import m17 from '../../../content/u3/collab/6.3.17.json';
import m6_5_1 from '../../../content/g6u5/collab/6.5.1.json';
import m6_5_3 from '../../../content/g6u5/collab/6.5.3.json';
import m6_5_4 from '../../../content/g6u5/collab/6.5.4.json';
import m6_5_6 from '../../../content/g6u5/collab/6.5.6.json';
import m6_5_7 from '../../../content/g6u5/collab/6.5.7.json';
import m6_5_2 from '../../../content/g6u5/collab/6.5.2.json';
import m6_5_5 from '../../../content/g6u5/collab/6.5.5.json';
import m6_5_10 from '../../../content/g6u5/collab/6.5.10.json';
import m6_5_11 from '../../../content/g6u5/collab/6.5.11.json';
import m6_5_8 from '../../../content/g6u5/collab/6.5.8.json';
import m6_5_9 from '../../../content/g6u5/collab/6.5.9.json';
import m6_5_14 from '../../../content/g6u5/collab/6.5.14.json';
import m6_5_12 from '../../../content/g6u5/collab/6.5.12.json';
import m6_5_13 from '../../../content/g6u5/collab/6.5.13.json';
import m6_5_15 from '../../../content/g6u5/collab/6.5.15.json';
import m6_6_7 from '../../../content/g6u6/collab/6.6.7.json';
import m6_6_1 from '../../../content/g6u6/collab/6.6.1.json';
import m6_6_2 from '../../../content/g6u6/collab/6.6.2.json';
import m6_6_3 from '../../../content/g6u6/collab/6.6.3.json';
import m6_6_4 from '../../../content/g6u6/collab/6.6.4.json';
import m6_6_5 from '../../../content/g6u6/collab/6.6.5.json';
import m6_6_6 from '../../../content/g6u6/collab/6.6.6.json';
import m6_6_8 from '../../../content/g6u6/collab/6.6.8.json';
import m6_6_9 from '../../../content/g6u6/collab/6.6.9.json';
import m6_6_10 from '../../../content/g6u6/collab/6.6.10.json';
import m6_6_12 from '../../../content/g6u6/collab/6.6.12.json';
import m6_6_17 from '../../../content/g6u6/collab/6.6.17.json';
import m6_6_11 from '../../../content/g6u6/collab/6.6.11.json';
import m6_6_14 from '../../../content/g6u6/collab/6.6.14.json';
import m6_6_19 from '../../../content/g6u6/collab/6.6.19.json';
import m6_6_15 from '../../../content/g6u6/collab/6.6.15.json';
import m6_6_13 from '../../../content/g6u6/collab/6.6.13.json';
import m6_6_16 from '../../../content/g6u6/collab/6.6.16.json';
import m6_6_18 from '../../../content/g6u6/collab/6.6.18.json';
import m6_7_1 from '../../../content/g6u7/collab/6.7.1.json';
import m6_7_2 from '../../../content/g6u7/collab/6.7.2.json';
import m6_7_3 from '../../../content/g6u7/collab/6.7.3.json';
import m6_7_5 from '../../../content/g6u7/collab/6.7.5.json';
import m6_7_6 from '../../../content/g6u7/collab/6.7.6.json';
import m6_7_4 from '../../../content/g6u7/collab/6.7.4.json';
import m6_7_7 from '../../../content/g6u7/collab/6.7.7.json';
import m6_7_8 from '../../../content/g6u7/collab/6.7.8.json';
import m6_7_9 from '../../../content/g6u7/collab/6.7.9.json';
import m6_8_1 from '../../../content/g6u8/collab/6.8.1.json';
import m6_7_10 from '../../../content/g6u7/collab/6.7.10.json';
import m6_7_12 from '../../../content/g6u7/collab/6.7.12.json';
import m6_7_11 from '../../../content/g6u7/collab/6.7.11.json';
import m6_7_15 from '../../../content/g6u7/collab/6.7.15.json';
import m6_7_13 from '../../../content/g6u7/collab/6.7.13.json';
import m6_7_14 from '../../../content/g6u7/collab/6.7.14.json';
import m6_7_16 from '../../../content/g6u7/collab/6.7.16.json';
import m6_7_19 from '../../../content/g6u7/collab/6.7.19.json';
import m6_7_18 from '../../../content/g6u7/collab/6.7.18.json';
import m6_7_17 from '../../../content/g6u7/collab/6.7.17.json';
import m6_8_2 from '../../../content/g6u8/collab/6.8.2.json';
import m6_8_3 from '../../../content/g6u8/collab/6.8.3.json';
import m6_8_4 from '../../../content/g6u8/collab/6.8.4.json';
import m6_8_5 from '../../../content/g6u8/collab/6.8.5.json';
import m6_8_6 from '../../../content/g6u8/collab/6.8.6.json';
import m6_8_7 from '../../../content/g6u8/collab/6.8.7.json';
import m6_8_8 from '../../../content/g6u8/collab/6.8.8.json';
import m6_8_9 from '../../../content/g6u8/collab/6.8.9.json';
import m6_8_10 from '../../../content/g6u8/collab/6.8.10.json';
import m6_8_11 from '../../../content/g6u8/collab/6.8.11.json';
import m7_6_1 from '../../../content/g7u6/collab/7.6.1.json';
import m6_8_12 from '../../../content/g6u8/collab/6.8.12.json';
import m6_8_13 from '../../../content/g6u8/collab/6.8.13.json';
import m6_8_14 from '../../../content/g6u8/collab/6.8.14.json';
import m6_8_15 from '../../../content/g6u8/collab/6.8.15.json';
import m6_8_17 from '../../../content/g6u8/collab/6.8.17.json';
import m6_8_16 from '../../../content/g6u8/collab/6.8.16.json';
import m6_8_18 from '../../../content/g6u8/collab/6.8.18.json';
import m7_6_3 from '../../../content/g7u6/collab/7.6.3.json';
import m7_6_4 from '../../../content/g7u6/collab/7.6.4.json';
import m7_6_5 from '../../../content/g7u6/collab/7.6.5.json';
import m7_6_2 from '../../../content/g7u6/collab/7.6.2.json';
import m7_8_1 from '../../../content/g7u8/collab/7.8.1.json';
import m7_6_6 from '../../../content/g7u6/collab/7.6.6.json';
import m7_6_8 from '../../../content/g7u6/collab/7.6.8.json';
import m7_6_7 from '../../../content/g7u6/collab/7.6.7.json';
import m7_7_1 from '../../../content/g7u7/collab/7.7.1.json';
import m7_6_10 from '../../../content/g7u6/collab/7.6.10.json';
import m7_6_9 from '../../../content/g7u6/collab/7.6.9.json';
import m7_8_3 from '../../../content/g7u8/collab/7.8.3.json';
import m7_6_12 from '../../../content/g7u6/collab/7.6.12.json';
import m7_6_11 from '../../../content/g7u6/collab/7.6.11.json';
import m7_8_4 from '../../../content/g7u8/collab/7.8.4.json';
import m7_8_2 from '../../../content/g7u8/collab/7.8.2.json';
import m7_7_3 from '../../../content/g7u7/collab/7.7.3.json';
import m7_6_13 from '../../../content/g7u6/collab/7.6.13.json';
import m7_6_14 from '../../../content/g7u6/collab/7.6.14.json';
import m7_7_2 from '../../../content/g7u7/collab/7.7.2.json';
import m7_7_4 from '../../../content/g7u7/collab/7.7.4.json';
import m7_6_15 from '../../../content/g7u6/collab/7.6.15.json';
import m7_8_5 from '../../../content/g7u8/collab/7.8.5.json';
import m7_6_16 from '../../../content/g7u6/collab/7.6.16.json';
import m7_8_6 from '../../../content/g7u8/collab/7.8.6.json';
import m7_6_18 from '../../../content/g7u6/collab/7.6.18.json';
import m7_6_17 from '../../../content/g7u6/collab/7.6.17.json';
import m7_6_19 from '../../../content/g7u6/collab/7.6.19.json';
import m7_7_6 from '../../../content/g7u7/collab/7.7.6.json';
import m7_7_5 from '../../../content/g7u7/collab/7.7.5.json';
import m7_8_7 from '../../../content/g7u8/collab/7.8.7.json';
import m7_6_20 from '../../../content/g7u6/collab/7.6.20.json';
import m7_6_22 from '../../../content/g7u6/collab/7.6.22.json';
import m7_6_23 from '../../../content/g7u6/collab/7.6.23.json';
import m7_6_21 from '../../../content/g7u6/collab/7.6.21.json';
import m7_7_9 from '../../../content/g7u7/collab/7.7.9.json';
import m7_7_8 from '../../../content/g7u7/collab/7.7.8.json';
import m7_8_10 from '../../../content/g7u8/collab/7.8.10.json';
import m7_8_8 from '../../../content/g7u8/collab/7.8.8.json';
import m7_7_7 from '../../../content/g7u7/collab/7.7.7.json';
import m7_8_9 from '../../../content/g7u8/collab/7.8.9.json';
import m7_7_10 from '../../../content/g7u7/collab/7.7.10.json';
import m7_8_11 from '../../../content/g7u8/collab/7.8.11.json';
import m7_7_11 from '../../../content/g7u7/collab/7.7.11.json';
import m7_8_12 from '../../../content/g7u8/collab/7.8.12.json';
import m7_8_14 from '../../../content/g7u8/collab/7.8.14.json';
import m7_7_13 from '../../../content/g7u7/collab/7.7.13.json';
import m7_7_12 from '../../../content/g7u7/collab/7.7.12.json';
import m7_8_13 from '../../../content/g7u8/collab/7.8.13.json';
import m7_7_14 from '../../../content/g7u7/collab/7.7.14.json';
import m7_8_15 from '../../../content/g7u8/collab/7.8.15.json';
import m7_7_15 from '../../../content/g7u7/collab/7.7.15.json';
import m7_7_16 from '../../../content/g7u7/collab/7.7.16.json';
import m7_8_16 from '../../../content/g7u8/collab/7.8.16.json';
import m7_8_17 from '../../../content/g7u8/collab/7.8.17.json';
import m7_7_17 from '../../../content/g7u7/collab/7.7.17.json';
import m7_8_18 from '../../../content/g7u8/collab/7.8.18.json';
import m7_8_20 from '../../../content/g7u8/collab/7.8.20.json';
import m7_8_19 from '../../../content/g7u8/collab/7.8.19.json';

export interface CollabMatchActivity {
  /** Prep's 4B misconception (v13 pair index) → Premo moment id and pattern index (into premo.patterns). */
  matches: { pair: number; moment: string | null; pattern: number | null; also?: number[]; text?: Record<string, string | string[]> }[];
  // `also`: further patterns that describe the same thinking (shown with it in Thinking).
  /** Prep's 4A strategy (v13 strategy index) → Premo pattern index. */
  strategies: { strategy: number; pattern: number; text?: Record<string, string> }[];
  /** In the Premo layer but not in Prep: shown in Collab as "More to watch for". */
  more: { moments: string[]; patterns: number[] };
}

export interface CollabMatch {
  code: string;
  status: 'draft' | 'reviewed';
  /** Who signed it off, and when. Required for 'reviewed'; `npm run check:release` refuses drafts. */
  reviewedBy?: string;
  reviewedOn?: string;
  reviewNotes: string[];
  activities: Record<string, CollabMatchActivity>;
}

const MATCHES: Record<string, CollabMatch> = {
  '6.3.1': m1 as unknown as CollabMatch,
  '6.3.2': m2 as unknown as CollabMatch,
  '6.3.3': m3 as unknown as CollabMatch,
  '6.3.4': m4 as unknown as CollabMatch,
  '6.3.5': m5 as unknown as CollabMatch,
  '6.3.6': m6 as unknown as CollabMatch,
  '6.3.7': m7 as unknown as CollabMatch,
  '6.3.8': m8 as unknown as CollabMatch,
  '6.3.9': m9 as unknown as CollabMatch,
  '6.3.10': m10 as unknown as CollabMatch,
  '6.3.11': m11 as unknown as CollabMatch,
  '6.3.12': m12 as unknown as CollabMatch,
  '6.3.13': m13 as unknown as CollabMatch,
  '6.3.14': m14 as unknown as CollabMatch,
  '6.3.15': m15 as unknown as CollabMatch,
  '6.3.16': m16 as unknown as CollabMatch,
  '6.3.17': m17 as unknown as CollabMatch,
  '6.5.1': m6_5_1 as unknown as CollabMatch,
  '6.5.3': m6_5_3 as unknown as CollabMatch,
  '6.5.4': m6_5_4 as unknown as CollabMatch,
  '6.5.6': m6_5_6 as unknown as CollabMatch,
  '6.5.7': m6_5_7 as unknown as CollabMatch,
  '6.5.2': m6_5_2 as unknown as CollabMatch,
  '6.5.5': m6_5_5 as unknown as CollabMatch,
  '6.5.10': m6_5_10 as unknown as CollabMatch,
  '6.5.11': m6_5_11 as unknown as CollabMatch,
  '6.5.8': m6_5_8 as unknown as CollabMatch,
  '6.5.9': m6_5_9 as unknown as CollabMatch,
  '6.5.14': m6_5_14 as unknown as CollabMatch,
  '6.5.12': m6_5_12 as unknown as CollabMatch,
  '6.5.13': m6_5_13 as unknown as CollabMatch,
  '6.5.15': m6_5_15 as unknown as CollabMatch,
  '6.6.7': m6_6_7 as unknown as CollabMatch,
  '6.6.1': m6_6_1 as unknown as CollabMatch,
  '6.6.2': m6_6_2 as unknown as CollabMatch,
  '6.6.3': m6_6_3 as unknown as CollabMatch,
  '6.6.4': m6_6_4 as unknown as CollabMatch,
  '6.6.5': m6_6_5 as unknown as CollabMatch,
  '6.6.6': m6_6_6 as unknown as CollabMatch,
  '6.6.8': m6_6_8 as unknown as CollabMatch,
  '6.6.9': m6_6_9 as unknown as CollabMatch,
  '6.6.10': m6_6_10 as unknown as CollabMatch,
  '6.6.12': m6_6_12 as unknown as CollabMatch,
  '6.6.17': m6_6_17 as unknown as CollabMatch,
  '6.6.11': m6_6_11 as unknown as CollabMatch,
  '6.6.14': m6_6_14 as unknown as CollabMatch,
  '6.6.19': m6_6_19 as unknown as CollabMatch,
  '6.6.15': m6_6_15 as unknown as CollabMatch,
  '6.6.13': m6_6_13 as unknown as CollabMatch,
  '6.6.16': m6_6_16 as unknown as CollabMatch,
  '6.6.18': m6_6_18 as unknown as CollabMatch,
  '6.7.1': m6_7_1 as unknown as CollabMatch,
  '6.7.2': m6_7_2 as unknown as CollabMatch,
  '6.7.3': m6_7_3 as unknown as CollabMatch,
  '6.7.5': m6_7_5 as unknown as CollabMatch,
  '6.7.6': m6_7_6 as unknown as CollabMatch,
  '6.7.4': m6_7_4 as unknown as CollabMatch,
  '6.7.7': m6_7_7 as unknown as CollabMatch,
  '6.7.8': m6_7_8 as unknown as CollabMatch,
  '6.7.9': m6_7_9 as unknown as CollabMatch,
  '6.8.1': m6_8_1 as unknown as CollabMatch,
  '6.7.10': m6_7_10 as unknown as CollabMatch,
  '6.7.12': m6_7_12 as unknown as CollabMatch,
  '6.7.11': m6_7_11 as unknown as CollabMatch,
  '6.7.15': m6_7_15 as unknown as CollabMatch,
  '6.7.13': m6_7_13 as unknown as CollabMatch,
  '6.7.14': m6_7_14 as unknown as CollabMatch,
  '6.7.16': m6_7_16 as unknown as CollabMatch,
  '6.7.19': m6_7_19 as unknown as CollabMatch,
  '6.7.18': m6_7_18 as unknown as CollabMatch,
  '6.7.17': m6_7_17 as unknown as CollabMatch,
  '6.8.2': m6_8_2 as unknown as CollabMatch,
  '6.8.3': m6_8_3 as unknown as CollabMatch,
  '6.8.4': m6_8_4 as unknown as CollabMatch,
  '6.8.5': m6_8_5 as unknown as CollabMatch,
  '6.8.6': m6_8_6 as unknown as CollabMatch,
  '6.8.7': m6_8_7 as unknown as CollabMatch,
  '6.8.8': m6_8_8 as unknown as CollabMatch,
  '6.8.9': m6_8_9 as unknown as CollabMatch,
  '6.8.10': m6_8_10 as unknown as CollabMatch,
  '6.8.11': m6_8_11 as unknown as CollabMatch,
  '7.6.1': m7_6_1 as unknown as CollabMatch,
  '6.8.12': m6_8_12 as unknown as CollabMatch,
  '6.8.13': m6_8_13 as unknown as CollabMatch,
  '6.8.14': m6_8_14 as unknown as CollabMatch,
  '6.8.15': m6_8_15 as unknown as CollabMatch,
  '6.8.17': m6_8_17 as unknown as CollabMatch,
  '6.8.16': m6_8_16 as unknown as CollabMatch,
  '6.8.18': m6_8_18 as unknown as CollabMatch,
  '7.6.3': m7_6_3 as unknown as CollabMatch,
  '7.6.4': m7_6_4 as unknown as CollabMatch,
  '7.6.5': m7_6_5 as unknown as CollabMatch,
  '7.6.2': m7_6_2 as unknown as CollabMatch,
  '7.8.1': m7_8_1 as unknown as CollabMatch,
  '7.6.6': m7_6_6 as unknown as CollabMatch,
  '7.6.8': m7_6_8 as unknown as CollabMatch,
  '7.6.7': m7_6_7 as unknown as CollabMatch,
  '7.7.1': m7_7_1 as unknown as CollabMatch,
  '7.6.10': m7_6_10 as unknown as CollabMatch,
  '7.6.9': m7_6_9 as unknown as CollabMatch,
  '7.8.3': m7_8_3 as unknown as CollabMatch,
  '7.6.12': m7_6_12 as unknown as CollabMatch,
  '7.6.11': m7_6_11 as unknown as CollabMatch,
  '7.8.4': m7_8_4 as unknown as CollabMatch,
  '7.8.2': m7_8_2 as unknown as CollabMatch,
  '7.7.3': m7_7_3 as unknown as CollabMatch,
  '7.6.13': m7_6_13 as unknown as CollabMatch,
  '7.6.14': m7_6_14 as unknown as CollabMatch,
  '7.7.2': m7_7_2 as unknown as CollabMatch,
  '7.7.4': m7_7_4 as unknown as CollabMatch,
  '7.6.15': m7_6_15 as unknown as CollabMatch,
  '7.8.5': m7_8_5 as unknown as CollabMatch,
  '7.6.16': m7_6_16 as unknown as CollabMatch,
  '7.8.6': m7_8_6 as unknown as CollabMatch,
  '7.6.18': m7_6_18 as unknown as CollabMatch,
  '7.6.17': m7_6_17 as unknown as CollabMatch,
  '7.6.19': m7_6_19 as unknown as CollabMatch,
  '7.7.6': m7_7_6 as unknown as CollabMatch,
  '7.7.5': m7_7_5 as unknown as CollabMatch,
  '7.8.7': m7_8_7 as unknown as CollabMatch,
  '7.6.20': m7_6_20 as unknown as CollabMatch,
  '7.6.22': m7_6_22 as unknown as CollabMatch,
  '7.6.23': m7_6_23 as unknown as CollabMatch,
  '7.6.21': m7_6_21 as unknown as CollabMatch,
  '7.7.9': m7_7_9 as unknown as CollabMatch,
  '7.7.8': m7_7_8 as unknown as CollabMatch,
  '7.8.10': m7_8_10 as unknown as CollabMatch,
  '7.8.8': m7_8_8 as unknown as CollabMatch,
  '7.7.7': m7_7_7 as unknown as CollabMatch,
  '7.8.9': m7_8_9 as unknown as CollabMatch,
  '7.7.10': m7_7_10 as unknown as CollabMatch,
  '7.8.11': m7_8_11 as unknown as CollabMatch,
  '7.7.11': m7_7_11 as unknown as CollabMatch,
  '7.8.12': m7_8_12 as unknown as CollabMatch,
  '7.8.14': m7_8_14 as unknown as CollabMatch,
  '7.7.13': m7_7_13 as unknown as CollabMatch,
  '7.7.12': m7_7_12 as unknown as CollabMatch,
  '7.8.13': m7_8_13 as unknown as CollabMatch,
  '7.7.14': m7_7_14 as unknown as CollabMatch,
  '7.8.15': m7_8_15 as unknown as CollabMatch,
  '7.7.15': m7_7_15 as unknown as CollabMatch,
  '7.7.16': m7_7_16 as unknown as CollabMatch,
  '7.8.16': m7_8_16 as unknown as CollabMatch,
  '7.8.17': m7_8_17 as unknown as CollabMatch,
  '7.7.17': m7_7_17 as unknown as CollabMatch,
  '7.8.18': m7_8_18 as unknown as CollabMatch,
  '7.8.20': m7_8_20 as unknown as CollabMatch,
  '7.8.19': m7_8_19 as unknown as CollabMatch,
};

export const getCollabMatch = (code: string): CollabMatch | null => MATCHES[code] ?? null;
