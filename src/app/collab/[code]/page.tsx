'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { getLesson, unitCodeOf } from '@/lib/u3/content';
import { getPlan } from '@/lib/u3/planContent';
import { getV13 } from '@/lib/u3/v13Content';
import { u3ToCollab } from '@/lib/u3/toCollab';
import { getCollabMatch } from '@/lib/u3/collabMatch';
import { useLesson } from '@/lib/lessonContext';
import CollabTools from '@/components/collab/CollabTools';
import { ImNotesProvider } from '@/components/collab/ImNotes';

// One Unit 3 lesson in Premo Collaboration: the five tools, from the authored content Prep shows.
export default function CollabLessonPage() {
  const { code } = useParams<{ code: string }>();
  // The content lookups build new objects each call, so key the adapter on the code alone.
  const u3 = useMemo(() => getLesson(code), [code]);
  const data = useMemo(() => {
    const lesson = getLesson(code);
    const plan = getPlan(code);
    return lesson && plan ? u3ToCollab(lesson, plan, getV13(code), getCollabMatch(code)) : null;
  }, [code]);
  const { setLesson } = useLesson();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // Some tools read the shared lesson context; keep it on this lesson.
  useEffect(() => {
    if (data) setLesson(data);
  }, [data, setLesson]);

  if (!mounted) return null;
  if (!data)
    return (
      <main style={{ maxWidth: 560, margin: '0 auto', padding: 24 }}>
        <p>Lesson {code} isn’t ready in Collab yet.</p>
        <p>
          <Link href={`/collab?unit=${unitCodeOf(code)}`}>All lessons</Link>
        </p>
      </main>
    );
  return (
    <ImNotesProvider lesson={u3!}>
      <CollabTools lesson={data} back={{ href: '/', label: 'All lessons' }} prepHref={`/plan/${code}`} />
    </ImNotesProvider>
  );
}
