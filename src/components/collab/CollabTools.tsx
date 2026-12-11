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

/** The five tools for one lesson: from an uploaded PDF (/lesson) or Unit 3's authored content (/collab/<code>). */
export default function CollabTools({
  lesson,
  onSavePlan,
  back,
  prepHref = '/prep',
}: {
  lesson: LessonData;
  onSavePlan?: () => void;
  back?: { href: string; label: string };
  prepHref?: string;
}) {
  const [activeTool, setActiveTool] = useState<ToolId>('quickread');
  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* Desktop: fixed top bar with header + nav */}
      <div className="hidden md:block fixed top-0 left-0 right-0 z-40 bg-card border-b border-line">
        <div className="mx-auto max-w-3xl px-6">
          <LessonHeader lesson={lesson} activeTool={activeTool} compact={false} onSavePlan={onSavePlan} back={back} actions={<ImButton target={{ lesson: true }} label="IM’s lesson" />} />
          <ToolNav activeTool={activeTool} onSelect={setActiveTool} />
        </div>
      </div>

      {/* Mobile: compact sticky header */}
      <div className="md:hidden sticky top-0 z-40 bg-card border-b border-line">
        <div className="px-4">
          <LessonHeader lesson={lesson} activeTool={activeTool} compact={true} onSavePlan={onSavePlan} back={back} />
        </div>
        <Link
          href={prepHref}
          className="flex items-center justify-between px-4 py-2.5 border-t border-line bg-surface-accent text-[0.8rem] font-semibold text-[#006C57]"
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
              <MobileQuickRead lesson={lesson} />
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
    </div>
  )
}
