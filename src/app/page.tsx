'use client';

import Welcome from '@/components/welcome/Welcome';
import { UNITS } from '@/lib/u3/content';
import { PLANNED } from '@/lib/u3/planContent';

// The welcome page: Premo Prep or Premo Collab, then a grade and unit. Premo Collab's lesson list
// moved to /collab. A unit is offered once it has lessons built.
const units = Object.values(UNITS)
  .filter((u) => PLANNED.some((c) => c in u.lessonTitles))
  .map((u) => ({ code: u.code, title: u.title, lessons: Object.keys(u.lessonTitles).length }));

export default function Home() {
  return <Welcome units={units} />;
}
