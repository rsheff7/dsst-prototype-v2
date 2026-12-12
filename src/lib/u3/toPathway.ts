/**
 * The coach suite's LessonPathway, fed from the planning lesson's own content (DSST #4).
 * One lesson, one source: this never loads the coach suite's separate generation of a
 * lesson, so the two can't disagree on screen. Only the fields the pathway's teacher view
 * shows are filled; the rest are empty.
 */
import type { LessonData } from '@/lib/types';
import type { U3Lesson } from './types';
import type { PlanLesson } from './planTypes';
import type { V13Lesson } from './v13Types';

const SLOT_LABEL: Record<string, string> = { 'warm-up': 'Warm-up', activity: 'Activity', optional: 'Optional activity', 'cool-down': 'Cool-down' };

/** "Pairs: 3–4 minutes…" → "Pairs". */
const groupingShort = (g?: string) => (g ? g.split(/[:.(]/)[0].trim() : '');

export function planToPathway(lesson: U3Lesson, plan: PlanLesson, v13: V13Lesson | null): { data: LessonData; keyIdeas: Record<string, string> } {
  const { im, premo } = lesson;
  const activities = im.activities.map((a) => ({
    id: a.id,
    title: a.title,
    function: SLOT_LABEL[a.slot] ?? 'Activity',
    // Empty where IM prints no time (6.5.15): the tools show nothing then.
    duration: a.minutes == null ? '' : `${a.minutes} min`,
    grouping: groupingShort(plan.activities.find((x) => x.id === a.id)?.grouping),
    language_demand: 'medium' as const,
    function_summary: '',
    learning_target: '',
    synthesis_prompt: '',
    is_crux: a.id === premo.crux,
    friction_points: [],
    success_signals: [],
    teacher_moves: [],
    causal_link: null,
    extension: null,
  }));
  const keyIdeas: Record<string, string> = Object.fromEntries(im.activities.map((a) => [a.id, v13?.activities[a.id]?.stamp ?? '']));
  // #3: the cool-down sits in the pathway with its minutes and, once DSST names it, its type.
  if ((im.coolDown.task ?? []).length) {
    const id = im.coolDown.id ?? 'cool-down';
    activities.push({
      ...activities[0],
      id,
      title: im.coolDown.title ?? 'Cool-down',
      function: 'Cool-down',
      duration: `${v13?.coolDown.minutes ?? im.coolDown.minutes ?? 5} min`,
      grouping: v13?.coolDown.type ?? '',
      is_crux: false,
    });
    keyIdeas[id] = '';
  }
  const data = {
    arc_statement: plan.story,
    destination: premo.goal,
    key_vocabulary: [],
    activities,
    lesson_synthesis: { prompt: '', builds_on: [] },
  } as unknown as LessonData;
  return { data, keyIdeas };
}
