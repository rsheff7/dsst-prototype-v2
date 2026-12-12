import { PLANNED } from '@/lib/u3/planContent';
import { getUnit } from '@/lib/u3/content';
import UnitView from '@/components/u3/UnitView';

// Premo Collaboration starts where Premo Prep does: the whole unit (?unit=6.5; Unit 3 by default).
// Each built lesson opens its five tools, fed from the same authored content Prep shows
// (docs/TOOLS-PLAN-ALIGNMENT.md).
// A server page, so only this unit (not every lesson's content) is sent to the browser.
export default async function Page({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const unit = getUnit((await searchParams).unit);
  const lessons = PLANNED.filter((c) => c in unit.lessonTitles);
  return <UnitView unit={unit} lessons={lessons} hrefBase="/collab" go="Collab →" opens="its five tools for studying the lesson with a coach" foldLanguage />;
}

export const dynamic = 'force-dynamic';
