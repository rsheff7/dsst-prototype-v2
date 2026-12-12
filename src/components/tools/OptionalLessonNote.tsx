import type { LessonData } from '@/lib/types';

/**
 * One line at the top of a lesson where IM marks every activity optional (6.5.15, 6.7.19, 7.8.20),
 * so the teacher reads it once instead of inferring it from an "Optional" tag on every card.
 */
export const isOptionalLesson = (lesson: LessonData) =>
  lesson.activities.length > 0 && // toCollab passes IM's slot through as the label ("Optional activity"), outside ActivityFunction's union.
  lesson.activities.every((a) => (a.function as string) === 'Optional activity');

export default function OptionalLessonNote({ lesson }: { lesson: LessonData }) {
  if (!isOptionalLesson(lesson)) return null;
  return (
    <p className="mb-5 text-[14px] leading-relaxed text-ink">
      <b>Optional lesson.</b> IM marks every activity in this lesson optional. Choose the ones that fit your time.
    </p>
  );
}
