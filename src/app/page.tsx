import Welcome from '@/components/welcome/Welcome';
import { UNITS } from '@/lib/u3/content';
import { PLANNED } from '@/lib/u3/planContent';

// The welcome page: Premo Prep or Premo Collab, then a grade and unit. Premo Collab's lesson list
// moved to /collab. A unit is offered once it has lessons built.
// A server page: the content modules hold every lesson, so the list is worked out here and only
// the unit codes, titles and counts reach the browser.
export default function Home() {
  const units = Object.values(UNITS)
    .filter((u) => PLANNED.some((c) => c in u.lessonTitles))
    .map((u) => ({ code: u.code, title: u.title, lessons: Object.keys(u.lessonTitles).length }));
  return <Welcome units={units} />;
}
