'use client';

import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { LessonData } from './types';
import type { WidaLevel } from './eld';
import { loadClassLevels, onClassLevels, saveClassLevels } from './eld/classLevels';

interface LessonContextValue {
  lesson: LessonData | null;
  setLesson: (lesson: LessonData) => void;
  /**
   * Educator-selected WIDA level. Null = no level selected → no ELD
   * convergence guidance surfaces. The convergence layer is opt-in by
   * design; the tool doesn't assume a level on behalf of the educator.
   */
  selectedWidaLevel: WidaLevel | null;
  setSelectedWidaLevel: (level: WidaLevel | null) => void;
  /**
   * Every level picked, lowest first (a class usually has several). selectedWidaLevel is the
   * lowest of them, for views that show one level at a time.
   */
  selectedWidaLevels: WidaLevel[];
  toggleWidaLevel: (level: WidaLevel) => void;
  clearWidaLevels: () => void;
}

const LessonContext = createContext<LessonContextValue | null>(null);

export function LessonProvider({ children }: { children: ReactNode }) {
  const [lesson, setLesson] = useState<LessonData | null>(null);
  const [selectedWidaLevels, setLevels] = useState<WidaLevel[]>([]);
  // The class's levels are remembered on this device and shared with Premo Prep (classLevels.ts):
  // read them once in the browser, follow changes made in Prep or another tab, and save ours.
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setLevels(loadClassLevels());
    setHydrated(true);
    return onClassLevels(setLevels);
  }, []);
  useEffect(() => {
    if (hydrated) saveClassLevels(selectedWidaLevels);
  }, [hydrated, selectedWidaLevels]);
  const selectedWidaLevel = selectedWidaLevels.length ? selectedWidaLevels[0] : null;
  const setSelectedWidaLevel = useCallback((level: WidaLevel | null) => setLevels(level === null ? [] : [level]), []);
  const toggleWidaLevel = useCallback(
    (level: WidaLevel) =>
      setLevels((ls) => (ls.includes(level) ? ls.filter((l) => l !== level) : [...ls, level].sort((a, b) => a - b))),
    [],
  );
  const clearWidaLevels = useCallback(() => setLevels([]), []);
  return (
    <LessonContext.Provider
      value={{ lesson, setLesson, selectedWidaLevel, setSelectedWidaLevel, selectedWidaLevels, toggleWidaLevel, clearWidaLevels }}
    >
      {children}
    </LessonContext.Provider>
  );
}

export function useLesson() {
  const ctx = useContext(LessonContext);
  if (!ctx) throw new Error('useLesson must be used within LessonProvider');
  return ctx;
}
