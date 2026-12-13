'use client';

import { useState, useEffect } from 'react';
import { LessonData, WristbandActivity, WristbandTile, Activity } from '@/lib/types';
import { MLRS, MlrEntry } from '@/lib/mlrs';
import { useLesson } from '@/lib/lessonContext';
import { kluFromElsf, resolve } from '@/lib/eld';
import WidaMobileSelector from './WidaMobileSelector';
import EldProficiencyView from '@/components/shared/EldProficiencyView';

interface Props {
  lesson: LessonData;
  /** Collab sets this: its header carries the WIDA picker Prep uses, so this one-level select is hidden. */
  hideWida?: boolean;
}

export default function MobileQuickRead({ lesson, hideWida = false }: Props) {
  const wb = lesson.wristband;
  const activityById = Object.fromEntries(lesson.activities.map((a) => [a.id, a]));
  const [destinationExpanded, setDestinationExpanded] = useState(true);
  const [mlrModalOpen, setMlrModalOpen] = useState(false);
  const [activeMlr, setActiveMlr] = useState<MlrEntry | null>(null);

const openMlrModal = (mlr: WristbandTile['mlr']) => {
    if (!mlr) return;
    
    const fullData = MLRS[mlr.number];
    setActiveMlr(fullData);
    setMlrModalOpen(true);
  };

  const closeMlrModal = () => {
    setMlrModalOpen(false);
    setActiveMlr(null);
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      {/* WIDA Proficiency Selector - Only shows when lesson has ELSF inference data */}
      {!hideWida && lesson.elsf_inference && lesson.elsf_inference.activities.length > 0 && (
        <WidaMobileSelector />
      )}
      
      {/* Lesson Destination - Collapsible Header */}
      <header className="bg-white border-b border-gray-200 px-4">
        <div className="py-3">
          <button
            type="button"
            onClick={() => setDestinationExpanded(!destinationExpanded)}
            className="w-full flex items-center justify-between"
            aria-expanded={destinationExpanded}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-gray-500">
              Lesson Destination
            </p>
            <span className="text-[9px] text-blue-600 font-medium">
              {destinationExpanded ? '▼' : '▲'}
            </span>
          </button>
          
          {destinationExpanded && (
            <p className="text-[0.825rem] font-semibold text-gray-800 leading-snug mt-2">
              {lesson.destination}
            </p>
          )}
        </div>
      </header>
      {wb.activities.some((wba) => wba.tiles.some((t) => t.friction_type && (t.friction_type === 'math' || t.friction_type === 'language' || t.friction_type === 'language-math'))) && (
        <section className="w-full mt-4 rounded-lg bg-white border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 bg-blue-50">
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-developing-text">
              Friction Types
            </p>
          </div>
          <ul className="px-4 py-2 space-y-1">
            <li className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--mobile-friction-math)' }} />
              <span className="text-[10px] text-gray-600">Math friction — conceptual challenge</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--mobile-friction-language)' }} />
              <span className="text-[10px] text-gray-600">Language friction — vocabulary or expression</span>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full" style={{ backgroundColor: 'var(--mobile-friction-both)' }} />
              <span className="text-[10px] text-gray-600">Both math + language</span>
            </li>
          </ul>
        </section>
      )}

      {/* Activity cards */}
<div className="flex-1 mt-4 space-y-3 w-full">
        {wb.activities.map((wba) => (
          <ActivityCard
            key={wba.activity_id}
            wba={wba}
            activity={activityById[wba.activity_id]}
            lesson={lesson}
            openMlrModal={openMlrModal}
          />
        ))}
      </div>

      {/* MLR Modal */}
      {mlrModalOpen && activeMlr && (
        <div
          className="fixed inset-0 bg-black/50 flex items-end justify-center z-50"
          onClick={closeMlrModal}
        >
          <div
            className="bg-white w-full max-w-md rounded-t-2xl p-6 max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-2">
              MLR {activeMlr.number} — {activeMlr.name}
            </h3>
            
            <p className="text-gray-700 leading-relaxed mb-4">
              {activeMlr.definition}
            </p>
            
            {activeMlr.structure && activeMlr.structure.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">How to use it</h4>
                <ol className="space-y-2">
                  {activeMlr.structure.map((step, i) => (
                    <li key={i} className="text-sm text-gray-700 leading-relaxed flex gap-2">
                      <span className="text-blue-600 font-medium">{i + 1}.</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            
            {activeMlr.example && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Example</h4>
                <p className="text-sm text-gray-700 leading-relaxed">
                  {activeMlr.example}
                </p>
              </div>
            )}
            
            <button
              type="button"
              onClick={closeMlrModal}
              className="mt-4 w-full bg-gray-100 border-none py-3.5 rounded-lg font-semibold text-gray-800"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ActivityCard({
  wba,
  activity,
  openMlrModal,
  lesson,
}: {
  wba: WristbandActivity;
  activity: Activity | undefined;
  openMlrModal: (mlr: WristbandTile['mlr']) => void;
  lesson: LessonData;
}) {
  const [expanded, setExpanded] = useState(false);
  const { selectedWidaLevel } = useLesson();

  if (!activity) return null;

  const frictionColor = getFrictionColor(wba.tiles[0]?.friction_type);

  // ELD Convergence — resolve the embedded move for the educator-selected
  // WIDA level. The KLU is DERIVED from ELSF's existing language_functions
  // output (never re-inferred). If no WIDA level is selected, the embedded
  // ELD move is not surfaced. Per architectural rule: deterministic, never
  // runtime model.
  const elsfActivity = lesson.elsf_inference?.activities.find(
    (elsf) => elsf.activity_id === activity.id,
  );
  const eldResolved =
    selectedWidaLevel !== null && elsfActivity
      ? resolve(
          kluFromElsf(elsfActivity.functional_language.language_functions),
          selectedWidaLevel,
        )
      : null;

  return (
    <article className="w-full rounded-lg bg-white border border-gray-200 shadow-sm overflow-hidden">
      {/* Activity header - tap to expand */}
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-4 py-3 bg-brand-primary text-white"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em]">
            {activity.is_crux ? 'CRUX' : 'Activity'}
          </span>
          <span className="text-[11px] font-semibold truncate">
            {activity.title}
          </span>
        </div>
        <span className="text-[10px] opacity-90">
          {expanded ? '▲' : '▼'}
        </span>
      </button>

      {/* Collapsible content - shows when expanded */}
{expanded && (
          <div className={`space-y-3 ${!wba.synthesis_short ? 'pb-4' : ''}`}>
            {activity.learning_target && (
              <div className="px-3 py-2 bg-gray-50 rounded-lg">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-gray-500 mb-1">
                  Target
                </p>
                <p className="text-[0.825rem] text-gray-700 leading-snug">
                  {activity.learning_target}
                </p>
              </div>
            )}

            {activity.avoid_guidance && (
              <div className="px-3 py-2 bg-red-50 rounded-lg border-l-2 border-red-300">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-red-700 mb-1">
                  Avoid
                </p>
                <p className="text-[0.825rem] text-red-800 leading-snug">
                  {activity.avoid_guidance}
                </p>
              </div>
            )}

            {/* Moments */}
            <div className="space-y-2">
              {wba.tiles.map((tile, i) => (
                <MomentTile key={i} tile={tile} openMlrModal={openMlrModal} />
              ))}
            </div>

            {/* ELD Guidance - only shows when WIDA level is selected */}
            <EldProficiencyView activityId={activity.id} lesson={lesson} compact />

            {/* Synthesis */}
            {wba.synthesis_short && (
              <div className="px-4 pt-2 pb-4 mt-2 bg-synth-bg border-t-2 border-synth-accent">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] mb-1" style={{ color: 'var(--color-synth-accent)' }}>
                  Synthesis
                </p>
                <p className="text-[0.825rem] font-semibold text-gray-800 leading-tight">
                  {wba.synthesis_short}
                </p>
              </div>
            )}
          </div>
        )}
    </article>
  );
}

function MomentTile({ tile, openMlrModal }: { tile: WristbandTile; openMlrModal: (mlr: WristbandTile['mlr']) => void }) {
  const frictionColor = getFrictionColor(tile.friction_type);

  return (
    <div className="moment-card">
      <div className="moment-card-content" style={{ borderLeftColor: frictionColor }}>
        <p className="text-[0.875rem] font-semibold text-gray-800 mb-1">
          {tile.observation_short}
        </p>
        <p className="text-[0.825rem] font-medium text-gray-700 leading-snug">
          {tile.move_short}
        </p>

        {/* Avoid guidance - always visible */}
        {tile.avoid_short && (
          <p className="mt-2 text-[0.75rem] text-red-700">
            <strong>Avoid:</strong> {tile.avoid_short}
          </p>
        )}

        {/* MLR badge - tap to open modal */}
        {tile.mlr && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openMlrModal(tile.mlr);
            }}
            className="mt-2 inline-flex items-center px-2 py-1 rounded-full"
            style={{ backgroundColor: 'var(--color-developing-bg)', color: 'var(--color-developing-text)' }}
          >
            <span className="text-[9px] font-bold">MLR {tile.mlr.number}</span>
          </button>
        )}
      </div>
    </div>
  );
}

function getFrictionColor(type: WristbandTile['friction_type']): string {
  switch (type) {
    case 'math':
      return 'var(--mobile-friction-math)';
    case 'language':
      return 'var(--mobile-friction-language)';
    case 'language-math':
      return 'var(--mobile-friction-both)';
    default:
      return 'var(--color-line)';
  }
}