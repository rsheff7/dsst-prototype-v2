'use client';

import { useEffect, useState } from 'react';
import PlanApp from '@/components/plan/PlanApp';
import { PilotBanner } from '@/components/u3/U3Notice';
import type { U3Lesson } from '@/lib/u3/types';
import type { PlanLesson as Plan } from '@/lib/u3/planTypes';
import type { V13Lesson } from '@/lib/u3/v13Types';

// Saved progress lives in this browser, so the planner renders only in the browser (see /u3/[code]).
export default function PlanLesson({ lesson, plan, v13 }: { lesson: U3Lesson; plan: Plan; v13: V13Lesson | null }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted)
    return <main style={{ maxWidth: 560, margin: '0 auto', padding: 24, color: 'var(--color-ink-muted)' }}>Loading tonight’s planning…</main>;
  return (
    <>
      <PilotBanner />
      <PlanApp key={lesson.im.code} lesson={lesson} plan={plan} v13={v13} />
    </>
  );
}
