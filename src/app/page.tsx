'use client';

import { PLANNED } from '@/lib/u3/planContent';
import UnitView from '@/components/u3/UnitView';

// Premo Collaboration starts where Premo Prep does: the whole unit. Each built lesson opens
// its five tools, fed from the same authored content Prep shows (docs/TOOLS-PLAN-ALIGNMENT.md).
export default function CollabIndex() {
  return (
    <UnitView lessons={PLANNED} href={(c) => `/collab/${c}`} go="Collab →" opens="its five tools for studying the lesson with a coach" foldLanguage />
  );
}
