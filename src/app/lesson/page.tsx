'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useLesson } from '@/lib/lessonContext';
import { exportLessonToFile } from '@/lib/fileUtils';
import CollabTools from '@/components/collab/CollabTools';

// The five tools for a lesson analyzed from an uploaded PDF (exploration only; see /upload).
export default function LessonPage() {
  const { lesson } = useLesson();
  const router = useRouter();

  useEffect(() => {
    if (!lesson) router.replace('/upload');
  }, [lesson, router]);

  if (!lesson) return null;
  return <CollabTools lesson={lesson} onSavePlan={() => exportLessonToFile(lesson)} />;
}
