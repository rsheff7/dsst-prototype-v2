import { PLANNED } from '@/lib/u3/planContent';
import { getUnit } from '@/lib/u3/content';
import UnitView from '@/components/u3/UnitView';

// The whole unit (?unit=6.5; Unit 3 by default), as on /u3, with each built lesson opening the planning view.
// A server page, so only this unit (not every lesson's content) is sent to the browser.
export default async function Page({ searchParams }: { searchParams: Promise<{ unit?: string }> }) {
  const unit = getUnit((await searchParams).unit);
  const lessons = PLANNED.filter((c) => c in unit.lessonTitles);
  return <UnitView unit={unit} lessons={lessons} hrefBase="/plan" go="Plan →" foldLanguage />;
}

export const dynamic = 'force-dynamic';
