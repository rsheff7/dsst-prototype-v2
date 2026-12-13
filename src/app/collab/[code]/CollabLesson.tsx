'use client';

import { useEffect, useMemo, useState } from 'react';
import { u3ToCollab } from '@/lib/u3/toCollab';
import { unitCodeOf } from '@/lib/u3/codes';
import { useLesson } from '@/lib/lessonContext';
import CollabTools from '@/components/collab/CollabTools';
import { ImNotesProvider } from '@/components/collab/ImNotes';
import type { U3Lesson } from '@/lib/u3/types';
import type { PlanLesson } from '@/lib/u3/planTypes';
import type { V13Lesson } from '@/lib/u3/v13Types';
import type { CollabMatch } from '@/lib/u3/collabMatch';

// One lesson in Premo Collaboration: the five tools, from the authored content Prep shows.
// The server page passes this lesson's files; the adapter runs here, as before.
export default function CollabLesson({
  lesson,
  plan,
  v13,
  match,
}: {
  lesson: U3Lesson;
  plan: PlanLesson;
  v13: V13Lesson | null;
  match: CollabMatch | null;
}) {
  const code = lesson.im.code;
  const data = useMemo(() => u3ToCollab(lesson, plan, v13, match), [lesson, plan, v13, match]);
  const { setLesson } = useLesson();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Some tools read the shared lesson context; keep it on this lesson.
  useEffect(() => {
    setLesson(data);
  }, [data, setLesson]);

  if (!mounted) return null;
  return (
    <ImNotesProvider lesson={lesson}>
      <CollabTools lesson={data} back={{ href: `/collab?unit=${unitCodeOf(code)}`, label: 'All lessons' }} prepHref={`/plan/${code}`} />
    </ImNotesProvider>
  );
}
