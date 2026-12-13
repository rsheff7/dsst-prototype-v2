import { PLANNED } from '@/lib/u3/planContent';
import { redirect } from 'next/navigation';
import { UNITS, getUnit } from '@/lib/u3/content';
import UnitView from '@/components/u3/UnitView';

// Premo Collaboration starts where Premo Prep does: the whole unit (?unit=6.5; no unit goes to the welcome page).
// Each built lesson opens its five tools, fed from the same authored content Prep shows
// (docs/TOOLS-PLAN-ALIGNMENT.md).
// A server page, so only this unit (not every lesson's content) is sent to the browser.
export default async function Page({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  // Without a known unit, start from the welcome page, which picks the app, grade and unit.
  const code = (await searchParams).unit;
  if (!code || !UNITS[code]) redirect('/');
  const unit = getUnit(code);
  const lessons = PLANNED.filter((c) => c in unit.lessonTitles);
  return <UnitView unit={unit} lessons={lessons} hrefBase="/collab" go="Collab →" opens="its five tools for studying the lesson with a coach" foldLanguage />;
}

export const dynamic = 'force-dynamic';
