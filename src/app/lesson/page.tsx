'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLesson } from '@/lib/lessonContext';
import { exportLessonToFile } from '@/lib/fileUtils';
import CollabTools from '@/components/collab/CollabTools';

// The five tools for a lesson analyzed from an uploaded PDF (exploration only; with the upload page and analysis API retired, only a lesson already held in this browser opens here).
export default function LessonPage() {
  const { lesson } = useLesson();
  const router = useRouter();

  useEffect(() => {
    if (!lesson) router.replace('/');
  }, [lesson, router]);

  if (!lesson) return null;
  return <CollabTools lesson={lesson} onSavePlan={() => exportLessonToFile(lesson)} />;
}
