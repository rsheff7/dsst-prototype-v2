'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { PLANNED } from '@/lib/u3/planContent';
import { getUnit } from '@/lib/u3/content';
import UnitView from '@/components/u3/UnitView';

// The whole unit (?unit=6.5; Unit 3 by default), as on /u3, with each built lesson opening the planning view.
function PlanIndex() {
  const unit = getUnit(useSearchParams().get('unit'));
  return <UnitView unit={unit} lessons={PLANNED} href={(c) => `/plan/${c}`} go="Plan →" foldLanguage />;
}

export default function Page() {
  return (
    <Suspense>
      <PlanIndex />
    </Suspense>
  );
}

export const dynamic = 'force-dynamic';
