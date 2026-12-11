/**
 * R11: one color per section type, everywhere it appears (all seven steps, rehearsal cards,
 * the in-class card and the printed record). The colors are CSS tokens in src/app/globals.css
 * (--sec-<key>-text / -bg / -border); this file is the one map from what a thing is to its section.
 * Text/background pairs meet WCAG AA (4.5:1): scripts/check-contrast.mjs.
 */
import type { RehearsalCard } from './u3/planTypes';

export const SECTIONS = {
  warmup: 'Warm-up',
  launch: 'Launch',
  work: 'Work time',
  activitySynthesis: 'Activity synthesis',
  lessonSynthesis: 'Lesson synthesis',
  coolDown: 'Cool-down',
  language: 'Language',
} as const;
export type Section = keyof typeof SECTIONS;

/** An IM activity slot's section; a regular activity has none of its own (its parts do). */
export const sectionOfSlot = (slot: string): Section | null => (slot === 'warm-up' ? 'warmup' : slot === 'cool-down' ? 'coolDown' : null);

/** A planning step's section, when the step is one section. */
export const sectionOfStep = (key: string): Section | null =>
  key === 'clo' ? 'language' : key === 'cool' || key === 'coolDown' ? 'coolDown' : key === 'synth' || key === 'lessonSynthesis' ? 'lessonSynthesis' : null;

/** v1.3.0: each Step 4 card's section (4F rehearses across sections, so it has none). */
export const sectionOfActCard = (card: string): Section | null =>
  ({ '4A': 'work', '4B': 'work', '4C': 'launch', '4D': 'work', '4E': 'activitySynthesis' } as Record<string, Section>)[card] ?? null;

/** A rehearsal card's section: what part of the lesson the moment happens in. */
export function sectionOfCard(c: Pick<RehearsalCard, 'kind'> & { name?: string }, slot?: string, momentKind?: string): Section | null {
  // "Choose who shares first" is decided as the discussion opens: the activity synthesis.
  if (c.kind === 'moment' && momentKind !== 'language' && slot && sectionOfSlot(slot)) return sectionOfSlot(slot);
  if (c.kind === 'moment' && (momentKind === 'which-work-first' || /^Choose (who|which|whose)\b.*\bfirst$/.test(c.name ?? ''))) return 'activitySynthesis';
  if (c.kind === 'rounds') return 'launch';
  if (c.kind === 'release') return 'work';
  if (c.kind === 'levels' || momentKind === 'language') return 'language';
  if (c.kind === 'synthesis') return 'activitySynthesis';
  if (c.kind === 'math') return slot ? sectionOfSlot(slot) : null;
  // A moment in a warm-up or cool-down happens there, not in work time.
  return (slot && sectionOfSlot(slot)) || 'work';
}
