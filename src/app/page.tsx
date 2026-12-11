'use client';

import Link from 'next/link';
import { PLANNED } from '@/lib/u3/planContent';
import UnitView from '@/components/u3/UnitView';

// Premo Collaboration starts where Premo Prep does: the whole unit. Each built lesson opens
// its five tools, fed from the same authored content Prep shows (docs/TOOLS-PLAN-ALIGNMENT.md).
export default function CollabIndex() {
  return (
    <>
      <UnitView lessons={PLANNED} href={(c) => `/collab/${c}`} go="Collab →" opens="its five tools for studying the lesson with a coach" foldLanguage />
      <p style={{ maxWidth: 560, margin: '0 auto', padding: '0 24px 32px', fontSize: 13, color: 'var(--color-ink-muted)' }}>
        Exploring a lesson outside Unit 3? <Link href="/upload">Analyze it from a PDF</Link>. That analysis is generated
        and not reviewed.
      </p>
    </>
  );
}
