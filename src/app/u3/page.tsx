import { BUILT, UNIT } from '@/lib/u3/content';
import UnitView from '@/components/u3/UnitView';

// Unit 3 at a glance, with each built lesson opening the prep DSST reviewed.
// A server page, so only Unit 3 (not every lesson's content) is sent to the browser.
export default function U3UnitPage() {
  return <UnitView unit={UNIT} lessons={BUILT.filter((c) => c in UNIT.lessonTitles)} hrefBase="/u3" go="Prep →" />;
}
