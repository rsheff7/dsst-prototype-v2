'use client';

import { useEffect, useState } from 'react';
import PrepApp from '@/components/prep/PrepApp';
import { PilotBanner } from '@/components/u3/U3Notice';
import type { U3Lesson as Lesson } from '@/lib/u3/types';

// Saved progress is read from this browser when the prep starts, so the prep renders only in
// the browser; a server render would show a fresh prep and then disagree with it.
export default function U3Lesson({ lesson }: { lesson: Lesson }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted)
    return <main style={{ maxWidth: 560, margin: '0 auto', padding: 24, color: 'var(--color-ink-muted)' }}>Loading tonight’s prep…</main>;
  return (
    <>
      <PilotBanner />
      <PrepApp key={lesson.im.code} u3={lesson} />
    </>
  );
}
