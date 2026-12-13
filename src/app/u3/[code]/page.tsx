import Link from 'next/link';
import { getLesson } from '@/lib/u3/content';
import U3Lesson from './U3Lesson';

// One Unit 3 lesson's phone prep, built ahead of time from IM's teacher materials. Nothing is
// analysed at upload; the lesson files ship with the app. A server page: only this lesson's
// files are sent to the browser.
export default async function U3LessonPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const lesson = getLesson(code);
  if (!lesson)
    return (
      <main style={{ maxWidth: 560, margin: '0 auto', padding: 24 }}>
        <p>Lesson {code} isn’t built yet.</p>
        <p>
          <Link href="/plan?unit=6.3">Back to Unit 3</Link>
        </p>
      </main>
    );
  return <U3Lesson lesson={lesson} />;
}
