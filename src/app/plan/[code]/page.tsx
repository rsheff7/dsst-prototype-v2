import Link from 'next/link';
import { getLesson, unitCodeOf } from '@/lib/u3/content';
import { getPlan } from '@/lib/u3/planContent';
import { getV13 } from '@/lib/u3/v13Content';
import PlanLesson from './PlanLesson';

// One lesson's planning view. A server page: it looks up this one lesson and sends only its
// files to the browser (the content modules hold every lesson).
export default async function PlanLessonPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const lesson = getLesson(code);
  const plan = getPlan(code);
  if (!lesson || !plan)
    return (
      <main style={{ maxWidth: 560, margin: '0 auto', padding: 24 }}>
        <p>Lesson {code} isn’t ready for the planning view yet.</p>
        <p>
          <Link href={`/plan?unit=${unitCodeOf(code)}`}>All lessons</Link>
        </p>
      </main>
    );
  return <PlanLesson lesson={lesson} plan={plan} v13={getV13(code)} />;
}
