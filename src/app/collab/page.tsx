'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PLANNED } from '@/lib/u3/planContent';
import { getUnit } from '@/lib/u3/content';
import UnitView from '@/components/u3/UnitView';

// Premo Collaboration starts where Premo Prep does: the whole unit (?unit=6.5; Unit 3 by default).
// Each built lesson opens its five tools, fed from the same authored content Prep shows
// (docs/TOOLS-PLAN-ALIGNMENT.md).
function CollabIndex() {
  const unit = getUnit(useSearchParams().get('unit'));
  return (
    <UnitView unit={unit} lessons={PLANNED} href={(c) => `/collab/${c}`} go="Collab →" opens="its five tools for studying the lesson with a coach" foldLanguage />
  );
}

export default function Page() {
  return (
    <Suspense>
      <CollabIndex />
    </Suspense>
  );
}
