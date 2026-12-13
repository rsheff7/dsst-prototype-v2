'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LessonData, ToolId } from '@/lib/types';
import LessonHeader from '@/components/shared/LessonHeader';
import ToolNav from '@/components/shared/ToolNav';
import MobileQuickRead from '@/components/mobile/MobileQuickRead';
import LessonPathway from '@/components/tools/LessonPathway';
import AdaptationGuardrails from '@/components/tools/AdaptationGuardrails';
import AnticipatedThinking from '@/components/tools/AnticipatedThinking';
import MoveWalkthrough from '@/components/tools/MoveWalkthrough';
import QuickRead from '@/components/tools/QuickRead';
import { ImButton } from '@/components/collab/ImNotes';
import WidaSheet, { WidaButton } from '@/components/wida/WidaSheet';
import { useLesson } from '@/lib/lessonContext';

/** The five tools for one lesson, from Unit 3's authored content (/collab/<code>). */
export default function CollabTools({
  lesson,
  onSavePlan,
  back,
  prepHref,
}: {
  lesson: LessonData;
  onSavePlan?: () => void;
  back?: { href: string; label: string };
  prepHref: string;
}) {
  const [activeTool, setTool] = useState<ToolId>('quickread');
  // WIDA levels: the same picker and the same remembered levels as Prep (components/wida, classLevels.ts).
  const { selectedWidaLevels, toggleWidaLevel } = useLesson();
  const [widaOpen, setWidaOpen] = useState(false);
  const wida = <WidaButton levels={selectedWidaLevels} onClick={() => setWidaOpen(true)} />;
  // A new tool starts at its top, not at the old tool's scroll position (design review B4).
  const setActiveTool = (t: ToolId) => {
    setTool(t);
    window.scrollTo({ top: 0 });
  };
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Desktop: fixed top bar with header + nav */}
      <div className="hidden md:block fixed top-0 left-0 right-0 z-40 bg-card border-b border-line">
        <div className="mx-auto max-w-3xl px-6">
          <LessonHeader lesson={lesson} activeTool={activeTool} compact={false} onSavePlan={onSavePlan} back={back} actions={<ImButton target={{ lesson: true }} label="IM’s lesson" />} wida={<div className="mt-3">{wida}</div>} />
          <ToolNav activeTool={activeTool} onSelect={setActiveTool} />
        </div>
      </div>

      {/* Mobile: compact sticky header */}
      <div className="md:hidden sticky top-0 z-40 bg-card border-b border-line">
        {/* Phone: a way back to the unit (the desktop header carries it; the compact one doesn't). */}
        {back && (
          <Link href={back.href} className="flex items-center min-h-[44px] px-4 text-[13px] font-semibold text-brand-deep border-b border-line">
            ← {back.label}
          </Link>
        )}
        <div className="px-4">
          <LessonHeader lesson={lesson} activeTool={activeTool} compact={true} onSavePlan={onSavePlan} back={back} />
          <div className="pb-3">{wida}</div>
        </div>
        <Link
          href={prepHref}
          className="flex items-center justify-between px-4 py-2.5 border-t border-line bg-surface-accent text-[13px] text-brand-deep font-semibold"
        >
          <span>Prep tonight on your phone</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>

<main className="flex-1 mx-auto w-full max-w-3xl px-4 md:px-6 pb-28 md:pb-12 pt-4 md:pt-20">
        <div className="hidden md:block" style={{ height: 120 }} />

        {activeTool === 'quickread' && (
          <>
            <div className="hidden md:block">
              <QuickRead lesson={lesson} />
            </div>
            <div className="md:hidden">
              <MobileQuickRead lesson={lesson} hideWida />
            </div>
          </>
        )}
        {activeTool === 'pathway' && (
          <LessonPathway lesson={lesson} onNavigate={setActiveTool} />
        )}
        {activeTool === 'adapt' && (
          <AdaptationGuardrails lesson={lesson} />
        )}
        {activeTool === 'thinking' && (
          <AnticipatedThinking lesson={lesson} />
        )}
        {activeTool === 'moves' && (
          <MoveWalkthrough lesson={lesson} />
        )}
</main>

      {widaOpen && <WidaSheet levels={selectedWidaLevels} onToggle={toggleWidaLevel} onClose={() => setWidaOpen(false)} />}

      {/* Phone: the five tools as a bottom bar (design review blocker B1). main's pb-28 leaves room for it. */}
      <nav
        aria-label="Tools"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-card border-t border-line"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <ToolNav mobile activeTool={activeTool} onSelect={setActiveTool} />
      </nav>
    </div>
  )
}
