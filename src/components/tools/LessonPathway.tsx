'use client';

import { useState, type ReactNode } from 'react';
import OptionalLessonNote from './OptionalLessonNote';
import { LessonData, Activity, FrictionPoint, ToolId } from '@/lib/types';
import ToolInfo from '@/components/shared/ToolInfo';
import MlrChip from '@/components/shared/MlrChip';
import { useLesson } from '@/lib/lessonContext';
import { kluFromElsf, resolve } from '@/lib/eld';
import EldProficiencyView from '@/components/shared/EldProficiencyView';
import LevelSupports from '@/components/collab/LevelSupports';
import { ImButton, ImSynthesisCredit } from '@/components/collab/ImNotes';
import { MathText } from '@/components/u3/MathText';

const ACCENT = 'var(--color-brand-primary)';
const SYNTH_ACCENT = 'var(--color-synth-accent)';
const SYNTH_BG = 'var(--color-synth-bg)';
const SYNTH_BG_TINT = 'var(--color-synth-bg-tint)';

const DEMAND_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  low: { bg: 'var(--color-demand-low-bg)', text: 'var(--color-demand-low-text)', label: 'Low' },
  medium: { bg: 'var(--color-demand-medium-bg)', text: 'var(--color-demand-medium-text)', label: 'Medium' },
  high: { bg: 'var(--color-demand-high-bg)', text: 'var(--color-demand-high-text)', label: 'High' },
};

const FRICTION_TYPE_LABEL: Record<FrictionPoint['type'], { label: string; bg: string; text: string }> = {
  math: { label: 'Math', bg: 'var(--color-bridging-bg)', text: 'var(--color-bridging-text)' },
  language: { label: 'Language', bg: 'var(--color-entering-bg)', text: 'var(--color-entering-text)' },
  'language-math': { label: 'Language + math', bg: 'var(--color-developing-bg)', text: 'var(--color-developing-text)' },
};

/**
 * The teacher planning app (/plan, Step 1) shows this pathway too (DSST tracker #1–#4).
 * Optional; without it the coach suite renders exactly as before.
 */
export interface PathwayTeacherView {
  /** Under each activity, the key idea / stamp students walk away with, in place of the misconception text. */
  keyIdeas: Record<string, string>;
  /** The lesson close's body (IM's lesson synthesis, verbatim, with credit). */
  close?: ReactNode;
}

interface Props {
  lesson: LessonData;
  /** Bottom links to the other coach tools. Without it they aren't shown. */
  onNavigate?: (tool: ToolId) => void;
  teacherView?: PathwayTeacherView;
}

function ProficiencyRow({
  label,
  level,
  bg,
  border,
  text,
}: {
  label: string;
  level: { text: string; mlr?: { number: number; name: string } };
  bg: string;
  border: string;
  text: string;
}) {
  return (
    <div
      className="rounded-lg border px-3 py-2"
      style={{ backgroundColor: bg, borderColor: border, color: text }}
    >
      <div className="flex items-baseline justify-between gap-2 mb-1 flex-wrap">
        <p className="text-[12px] font-bold uppercase tracking-[0.08em]">{label}</p>
        {level.mlr && (
          <span
            className="text-[12px] rounded-full px-1.5 py-0.5 font-bold"
            style={{ backgroundColor: 'var(--color-developing-bg)', color: 'var(--color-developing-text)' }}
          >
            MLR {level.mlr.number}
          </span>
        )}
      </div>
      <p className="text-[13.5px] leading-relaxed">{level.text}</p>
    </div>
  );
}

function ActivityCard({
  activity,
  lesson,
  keyIdea,
}: {
  activity: Activity;
  /** Teacher view: the stamp, shown in place of the guidance and language folds. */
  keyIdea?: string;
  // by_proficiency used to be threaded in here and rendered as three cards. The
  // ELD surface superseded that view, and the prop was left behind unread while
  // the component below showed the generic lens move instead. EldProficiencyView
  // now reads the lesson's band move itself.
  lesson: LessonData;
}) {
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const { selectedWidaLevels } = useLesson();

  // ELD Convergence — resolve the embedded move for the educator-selected
  // WIDA level. The KLU is DERIVED from ELSF's existing language_functions
  // output (never re-inferred). If no WIDA level is selected, or no ELSF
  // inference exists for this activity, the embedded ELD move is not
  // surfaced. Per architectural rule: deterministic, never runtime model.
  const elsfActivity = lesson.elsf_inference?.activities.find(
    (a) => a.activity_id === activity.id,
  );
  // One embedded move per level picked in the header (generated lessons only).
  const eldMoves =
    elsfActivity && !lesson.level_supports
      ? selectedWidaLevels.map((level) => resolve(kluFromElsf(elsfActivity.functional_language.language_functions), level))
      : [];
  const eldResolved = eldMoves[0] ?? null;
  // Authored lessons (Collab) don't rate language demand; show the badge without a rating.
  const langNotes = lesson.language_notes?.find((n) => n.activity_id === activity.id);
  const demand = DEMAND_STYLES[activity.language_demand] ?? { bg: 'var(--color-demand-medium-bg)', text: 'var(--color-demand-medium-text)', label: 'Unrated' };
  const langFrictions = activity.friction_points.filter(
    (fp) => fp.type === 'language' || fp.type === 'language-math',
  );

  const toggleMain = () => {
    setOpen((o) => {
      const next = !o;
      if (next) setLangOpen(false);
      return next;
    });
  };
  const toggleLang = () => {
    setLangOpen((v) => {
      const next = !v;
      if (next) setOpen(false);
      return next;
    });
  };

  return (
    <div className="relative pl-12 pb-6">
      <div
        className={`absolute left-0 top-5 h-10 w-10 rounded-full border-2 bg-card flex items-center justify-center shadow-sm ${activity.is_crux ? '' : 'border-line'}`}
        style={activity.is_crux ? { borderColor: ACCENT, borderWidth: 2 } : {}}
      >
        <span className="text-[12px] font-semibold text-ink-muted">{activity.id}</span>
      </div>

      <div
        className={`rounded-xl border border-line bg-card shadow-sm overflow-hidden ${activity.is_crux ? 'border-l-[3px]' : ''}`}
        style={activity.is_crux ? { borderLeftColor: ACCENT } : {}}
      >
        {keyIdea !== undefined ? (
          <div className="w-full text-left px-5 pt-5 pb-4">
            <div className="flex items-center justify-between gap-3 mb-1.5">
              <span className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: ACCENT }}>
                {activity.function}
              </span>
              {activity.is_crux && (
                <span className="text-[12px] tracking-[0.02em] text-white px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: ACCENT }}>
                  Crux
                </span>
              )}
            </div>
            <h3 className="text-[17px] text-ink leading-snug font-medium">{activity.title}</h3>
            <div className="mt-1 flex items-center gap-2.5 flex-wrap">
              {activity.duration && <span className="text-[12px] text-ink-muted font-semibold">{activity.duration}</span>}
              {activity.grouping && (
                <>
                  {activity.duration && <span className="text-ink-muted text-[12px] font-semibold">·</span>}
                  <span className="text-[12px] text-ink-muted font-semibold">{activity.grouping}</span>
                </>
              )}
            </div>
            {keyIdea && (
              <div className="mt-3">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] mb-1" style={{ color: ACCENT }}>
                  Key idea students walk away with
                </p>
                <p className="text-[14px] text-ink leading-[1.6]"><MathText>{keyIdea}</MathText></p>
              </div>
            )}
          </div>
        ) : (
        <button
          onClick={toggleMain}
          className="w-full text-left px-5 pt-5 pb-3 focus-visible:outline-none cursor-pointer"
        >
          <div className="flex items-center justify-between gap-3 mb-1.5">
            <span
              className="text-[12px] font-bold uppercase tracking-[0.08em]"
              style={{ color: ACCENT }}
            >
              {activity.function}
            </span>
            {activity.is_crux && (
              <span
                className="text-[12px] tracking-[0.02em] text-white px-2 py-0.5 rounded-full font-bold"
                style={{ backgroundColor: ACCENT }}
              >
                Crux
              </span>
            )}
          </div>

          <h3 className="text-[17px] text-ink leading-snug font-medium">{activity.title}</h3>

          <p
            className="mt-2.5 text-[14px] text-ink leading-[1.65] max-w-[58ch]"
          >
            {activity.function_summary}
          </p>

          <div className="mt-3.5 flex items-center gap-2.5 flex-wrap">
            {activity.duration && <span className="text-[12px] text-ink-muted font-semibold">{activity.duration}</span>}
            {activity.duration && activity.grouping && <span className="text-ink-muted text-[12px] font-semibold">·</span>}
            {activity.grouping && <span className="text-[12px] text-ink-muted font-semibold">{activity.grouping}</span>}
            <span className="ml-auto inline-flex items-center gap-1.5 flex-wrap">
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  toggleLang();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.stopPropagation();
                    e.preventDefault();
                    toggleLang();
                  }
                }}
                className="rounded-full px-2 py-0.5 text-[12px] cursor-pointer hover:opacity-85 transition-opacity focus-visible:outline-none inline-flex items-center gap-1 font-bold"
                style={{ backgroundColor: demand.bg, color: demand.text }}
                aria-label={`${demand.label} language demand. ${langOpen ? 'Hide' : 'Show'} language support.`}
                aria-expanded={langOpen}
              >
                Language support
                <span className="text-[12px] opacity-70">{langOpen ? '−' : '+'}</span>
              </span>
              <span
                className="rounded-full border px-2 py-0.5 text-[12px] inline-flex items-center gap-1 select-none font-bold"
                style={{ borderColor: ACCENT, color: ACCENT, backgroundColor: 'var(--color-card)' }}
                aria-hidden="true"
              >
                Activity guidance
                <span className="text-[12px] opacity-70">{open ? '−' : '+'}</span>
              </span>
            </span>
          </div>
        </button>
        )}

        {/* Language demand accordion */}
        <div
          className="grid transition-all duration-200 ease-in-out"
          style={{ gridTemplateRows: langOpen ? '1fr' : '0fr' }}
        >
          <div className="overflow-hidden">
            {langFrictions.length > 0 && (
              <div className="border-t border-line-subtle px-5 py-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2.5">
                  Where language gets in the way
                </p>
                <div className="space-y-2.5">
                  {langFrictions.map((fp, i) => {
                    const typeStyle = FRICTION_TYPE_LABEL[fp.type];
                    return (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="mt-[3px] shrink-0 text-adapt text-[12px]">▲</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13.5px] text-ink-muted leading-relaxed">{fp.description}</p>
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span
                              className="inline-block rounded-full px-2 py-0.5 text-[12px] font-bold"
                              style={{ backgroundColor: typeStyle.bg, color: typeStyle.text }}
                            >
                              {typeStyle.label}
                            </span>
                            {fp.mlr && <MlrChip mlr={fp.mlr} />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
            {/* Authored lessons (Collab): Premo's language barriers and IM's supports for English learners. */}
            {keyIdea === undefined && langNotes && langNotes.barriers.length > 0 && (
              <div className="border-t border-line-subtle px-5 py-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2.5">
                  Where language may get in the way · Premo’s notes
                </p>
                <ul className="space-y-1.5">
                  {langNotes.barriers.map((b, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[13.5px] text-ink-muted leading-relaxed">
                      <span className="mt-[3px] shrink-0 text-adapt text-[12px]">▲</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {keyIdea === undefined && langNotes && langNotes.im.length > 0 && (
              <div className="border-t border-line-subtle px-5 py-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2.5">
                  Supports for multilingual learners · IM
                </p>
                <div className="space-y-3">
                  {langNotes.im.map((x, i) => (
                    <div key={i} className="space-y-1.5">
                      {x.mlr && <MlrChip mlr={x.mlr} />}
                      <p className="text-[13.5px] text-ink-muted leading-relaxed">{x.text}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
                  <ImButton target={{ activity: activity.id, section: 'supports' }} label="Read it in IM’s notes" />
                  <p className="text-[12px] font-semibold text-ink-muted">IM 6–8 Math, CC BY 4.0, as IM wrote it.</p>
                </div>
              </div>
            )}
            {/* The teacher view (planning app) leaves this out: its supports come in Step 4. */}
            {keyIdea === undefined && (
              <div className="border-t border-line-subtle px-5 py-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2.5">
                  {lesson.level_supports ? 'Language supports by level' : 'Differentiation for this learner'}
                </p>
                {lesson.level_supports ? (
                  activity.id === lesson.level_supports.activity_id ? (
                    <LevelSupports data={lesson.level_supports} levels={selectedWidaLevels} compact />
                  ) : (
                    <p className="text-[13.5px] text-ink-muted">
                      Supports by level are on the crux, {lesson.level_supports.activity_id}.
                    </p>
                  )
                ) : (
                  <EldProficiencyView activityId={activity.id} lesson={lesson} compact />
                )}
              </div>
            )}
          </div>
        </div>

        <div
          className="grid transition-all duration-200 ease-in-out"
          style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
        >
          <div className="overflow-hidden">
            {/* Collab, Unit 3: IM's own notes for this activity, as Prep offers them. */}
            {keyIdea === undefined && lesson.language_notes && (
              <div className="border-t border-line-subtle px-5 py-3 flex flex-wrap gap-2">
                <ImButton target={{ activity: activity.id, section: 'purpose' }} label="IM’s notes" />
                <ImButton target={{ activity: activity.id, section: 'launch' }} label="IM’s launch" />
                <ImButton target={{ activity: activity.id, section: 'synthesis' }} label="IM’s activity synthesis" />
              </div>
            )}
            {activity.learning_target && (
              <div
                className="border-t border-line-subtle px-5 py-4"
                style={{ backgroundColor: 'var(--color-surface)' }}
              >
                <p
                  className="text-[12px] font-bold uppercase tracking-[0.08em] mb-1.5"
                  style={{ color: ACCENT }}
                >
                  Learning target for this activity
                </p>
                <p
                  className="text-[16px] text-ink leading-[1.55]"
                >
                  {activity.learning_target}
                </p>
              </div>
            )}
            {activity.causal_link && (
              <div
                className="border-t border-line-subtle px-5 py-4"
                style={{ backgroundColor: 'var(--color-surface)' }}
              >
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-1.5">
                  Why this activity matters
                </p>
                <p className="text-[13.5px] text-ink-muted leading-[1.65] italic">
                  {activity.causal_link}
                </p>
              </div>
            )}

            {activity.success_signals.length > 0 && (
              <div className="border-t border-line-subtle px-5 py-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2.5">
                  Signals of strong thinking
                </p>
                <div className="space-y-2">
                  {activity.success_signals.map((signal, i) => (
                    <div key={i} className="flex items-start gap-2.5">
                      <span className="mt-[3px] shrink-0 text-[12px]" style={{ color: ACCENT }}>●</span>
                      <p className="text-[13.5px] text-ink-muted leading-relaxed">{signal}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activity.friction_points.length > 0 && (
              <div className="border-t border-line-subtle px-5 py-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2.5">
                  Where it gets hard
                </p>
                <div className="space-y-2.5">
                  {activity.friction_points.map((fp, i) => {
                    const typeStyle = FRICTION_TYPE_LABEL[fp.type];
                    return (
                      <div key={i} className="flex items-start gap-2.5">
                        <span className="mt-[3px] shrink-0 text-adapt text-[12px]">▲</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13.5px] text-ink-muted leading-relaxed">{fp.description}</p>
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span
                              className="inline-block rounded-full px-2 py-0.5 text-[12px] font-bold"
                              style={{ backgroundColor: typeStyle.bg, color: typeStyle.text }}
                            >
                              {typeStyle.label}
                            </span>
                            {fp.mlr && <MlrChip mlr={fp.mlr} />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {(activity.teacher_moves.length > 0 || eldResolved) && (
              <div className="border-t border-line-subtle px-5 py-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2.5">
                  Teacher moves
                </p>
                <ul className="space-y-2.5">
                  {activity.teacher_moves.map((move, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-line" />
                      <div className="flex-1 min-w-0">
                        <span className="text-[13.5px] text-ink-muted leading-relaxed">{move.text}</span>
                        {move.mlr && (
                          <div className="mt-1">
                            <MlrChip mlr={move.mlr} />
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                  {eldMoves.map((eldResolved) => (
                    <li key={eldResolved.surfaceAnchor.level} className="flex items-start gap-2.5">
                      <span
                        className="mt-[0.4rem] h-1.5 w-1.5 shrink-0 rounded-full"
                        style={{ backgroundColor: 'var(--sec-language-text)' }}
                      />
                      <div className="flex-1 min-w-0">
                        <span className="text-[14px] text-ink leading-relaxed">
                          {eldResolved.embeddedMove}
                        </span>
                        <div className="mt-1">
                          <span
                            className="inline-block rounded-full px-2 py-0.5 text-[12px] font-bold"
                            style={{ backgroundColor: 'var(--color-developing-bg)', color: 'var(--color-developing-text)' }}
                            title={`Differentiated for a learner at WIDA ${eldResolved.surfaceAnchor.level}: ${eldResolved.surfaceAnchor.label}`}
                          >
                            For {eldResolved.surfaceAnchor.label} ·{' '}
                            {eldResolved.dimensionTargets.discourse.does}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activity.synthesis_prompt && (
              <div
                className="border-t-2 px-5 py-4"
                style={{ backgroundColor: SYNTH_BG, borderTopColor: SYNTH_ACCENT }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className="text-[12px] tracking-[0.02em] text-white px-2 py-0.5 rounded-full font-bold"
                    style={{ backgroundColor: SYNTH_ACCENT }}
                  >
                    Close
                  </span>
                  <p
                    className="text-[12px] font-bold uppercase tracking-[0.08em]"
                    style={{ color: SYNTH_ACCENT }}
                  >
                    Synthesize toward the learning target
                  </p>
                </div>
                <p className="text-[14px] text-ink leading-[1.65]">
                  {activity.synthesis_prompt}
                </p>
              </div>
            )}

            {activity.extension && (
              <div className="border-t border-line-subtle px-5 py-4">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2">
                  For students who finish early
                </p>
                <div className="rounded-lg border-2 border-dashed border-line p-3">
                  <p className="text-[13.5px] text-ink-muted leading-relaxed whitespace-pre-line">{activity.extension}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LessonPathway({ lesson, onNavigate, teacherView }: Props) {
  return (
    <div className={teacherView ? '' : 'pt-6'}>
      {!teacherView && (
        <>
          <ToolInfo toolId="pathway" />
          <div className="h-6" />
          <OptionalLessonNote lesson={lesson} />
        </>
      )}

      {/* Arc statement */}
      <div
        className="rounded-xl border border-line bg-card shadow-sm overflow-hidden border-l-[3px]"
        style={{ borderLeftColor: ACCENT }}
      >
        <div className="px-6 py-5">
          <p
            className="text-[12px] font-bold uppercase tracking-[0.08em] mb-2"
            style={{ color: ACCENT }}
          >
            The arc of this lesson
          </p>
          <p
            className="text-[16px] text-ink leading-[1.65]"
          >
            <MathText>{lesson.arc_statement}</MathText>
          </p>
        </div>

        <div className="border-t border-line-subtle px-6 py-4 bg-surface">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-1">
            Where students must arrive
          </p>
          <p className="text-[13.5px] text-ink-muted leading-[1.65]"><MathText>{lesson.destination}</MathText></p>
        </div>
      </div>

      {/* Activity timeline */}
      <div className="mt-10 relative">
        <div
          className="absolute left-[19px] top-6 bottom-6 w-px"
          style={{ backgroundColor: 'var(--color-line)' }}
        />

        <div className="space-y-0">
          {lesson.activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} lesson={lesson} keyIdea={teacherView ? (teacherView.keyIdeas[activity.id] ?? '') : undefined} />
          ))}
        </div>
      </div>

      {/* Lesson close — lesson_synthesis */}
      {(lesson.lesson_synthesis.prompt || lesson.lesson_synthesis.builds_on.length > 0 || teacherView?.close) && (
        <div className="relative pl-12 pb-2">
          <div
            className="absolute left-0 top-5 h-10 w-10 rounded-full border-2 flex items-center justify-center shadow-sm"
            style={{ borderColor: SYNTH_ACCENT, backgroundColor: SYNTH_BG_TINT, borderWidth: 2 }}
          >
            <span className="text-[15px] font-bold" style={{ color: SYNTH_ACCENT }}>★</span>
          </div>

          <div
            className="rounded-xl border shadow-sm overflow-hidden border-l-[3px]"
            style={{ backgroundColor: SYNTH_BG, borderColor: 'var(--color-synth-border)', borderLeftColor: SYNTH_ACCENT }}
          >
            <div
              className="px-5 py-3 border-b"
              style={{ borderColor: 'var(--color-synth-border)', backgroundColor: SYNTH_BG_TINT }}
            >
              <p
                className="text-[12px] font-bold uppercase tracking-[0.08em]"
                style={{ color: SYNTH_ACCENT }}
              >
                Lesson close — synthesize toward the destination
              </p>
            </div>

            {lesson.destination && (
              <div className="px-6 py-4 border-b" style={{ borderColor: 'var(--color-synth-border)' }}>
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-1.5">
                  Land here
                </p>
                <p
                  className="text-[16px] text-ink leading-[1.55]"
                >
                  <MathText>{lesson.destination}</MathText>
                </p>
              </div>
            )}

            {teacherView?.close && <div className="px-6 py-5">{teacherView.close}</div>}

            {!teacherView?.close && lesson.lesson_synthesis.prompt && (
              <div className="px-6 py-5">
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2">
                  How to close
                </p>
                <p className="text-[16px] text-ink leading-[1.65]">
                  {lesson.lesson_synthesis.prompt}
                </p>
                {lesson.lesson_synthesis.from_im && <ImSynthesisCredit omitted={lesson.lesson_synthesis.im_omitted} />}
              </div>
            )}

            {lesson.lesson_synthesis.builds_on.length > 0 && (
              <div className="px-6 py-4 border-t" style={{ borderColor: 'var(--color-synth-border)' }}>
                <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted mb-2">
                  This close builds on
                </p>
                <ul className="space-y-1.5">
                  {lesson.lesson_synthesis.builds_on.map((line, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="mt-[5px] shrink-0" style={{ color: SYNTH_ACCENT }}>›</span>
                      <span className="text-[13.5px] text-ink-muted leading-[1.55]">{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Key vocabulary if present */}
      {lesson.key_vocabulary.length > 0 && (
        <div className="mt-2 mb-8 rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--color-surface-accent)' }}>
          <div className="px-5 py-3 border-b" style={{ borderColor: 'var(--color-line)' }}>
            <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: 'var(--color-entering-text)' }}>
              Pre-teach before the lesson
            </p>
          </div>
          <div className="divide-y" style={{ borderColor: 'var(--color-line)' }}>
            {lesson.key_vocabulary.map((v) => (
              <div key={v.term} className="px-5 py-3">
                <span className="text-[13px] font-semibold" style={{ color: 'var(--color-entering-text)' }}>
                  {v.term}
                </span>
                <span className="text-[13.5px] ml-1" style={{ color: 'var(--color-entering-text)', opacity: 0.85 }}>
                  {' — '}
                  {v.definition}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom nav */}
      {onNavigate && (
      <div className="mt-8 flex gap-3 flex-wrap">
        <button
          onClick={() => onNavigate('moves')}
          className="flex-1 min-w-0 rounded-xl border border-line bg-card px-5 py-3 text-[15px] text-ink hover:bg-surface-accent transition-colors cursor-pointer text-left font-bold"
        >
          Walk through the moves →
        </button>
        <button
          onClick={() => onNavigate('adapt')}
          className="flex-1 min-w-0 rounded-xl border border-line bg-card px-5 py-3 text-[15px] text-ink hover:bg-surface-accent transition-colors cursor-pointer text-left font-bold"
        >
          Adapt this lesson →
        </button>
      </div>
      )}
    </div>
  );
}
