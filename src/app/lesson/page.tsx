'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLesson } from '@/lib/lessonContext';
import { exportLessonToFile } from '@/lib/fileUtils';
import CollabTools from '@/components/collab/CollabTools';

// The five tools for a lesson analyzed from an uploaded PDF (exploration only; the upload page is retired, so only a lesson already loaded, such as /how-to's sample, opens here).
export default function LessonPage() {
  const { lesson } = useLesson();
  const router = useRouter();

  useEffect(() => {
    if (!lesson) router.replace('/');
  }, [lesson, router]);

  if (!lesson) return null;
  return <CollabTools lesson={lesson} onSavePlan={() => exportLessonToFile(lesson)} />;
}
