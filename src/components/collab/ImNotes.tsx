'use client';

/**
 * IM's lesson, opened from inside Collab's tools, as Prep opens it from its cards.
 *
 * Prep (a phone) shows IM's text in a bottom sheet. Collab is used at a desk, often in a
 * coaching meeting, so IM's notes open in a panel beside the tool: the coach keeps the
 * Premo view and IM's words side by side. Each button opens the panel at the section its
 * context is about (the misconceptions from Moves, the supports from a language panel, the
 * synthesis for "who shares first"); the panel's own tabs reach every other activity and
 * section without closing it. On a narrow screen the panel becomes a bottom sheet.
 *
 * Only Unit 3 lessons have IM's layer; for a lesson from a PDF there is no provider, and
 * every ImButton renders nothing.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import type { U3Lesson } from '@/lib/u3/types';
import U3ActivityNotes from '@/components/u3/U3ActivityNotes';
import { IMLines, ImagesCtx } from '@/components/u3/MathText';
import { ImCredit } from '@/components/u3/U3Notice';
import { Icon } from '@/components/prep/parts';

export type ImSection = 'purpose' | 'launch' | 'task' | 'response' | 'misconceptions' | 'synthesis' | 'supports' | 'extension';
export type LessonSection = 'goals' | 'narrative' | 'lesson-synthesis' | 'cool-down' | 'summary';
export type ImTarget = { activity: string; section?: ImSection } | { lesson: true; section?: LessonSection };

const ACT_SECTIONS: { key: ImSection; label: string }[] = [
  { key: 'purpose', label: 'What it is for' },
  { key: 'launch', label: 'Launch' },
  { key: 'task', label: 'Task' },
  { key: 'response', label: 'Response' },
  { key: 'misconceptions', label: 'Misconceptions' },
  { key: 'synthesis', label: 'Synthesis' },
  { key: 'supports', label: 'Supports' },
  { key: 'extension', label: 'Extension' },
];
const LESSON_SECTIONS: { key: LessonSection; label: string }[] = [
  { key: 'goals', label: 'Learning goals' },
  { key: 'narrative', label: 'Narrative' },
  { key: 'lesson-synthesis', label: 'Lesson synthesis' },
  { key: 'cool-down', label: 'Cool-down' },
  { key: 'summary', label: 'Student summary' },
];

const Ctx = createContext<{ lesson: U3Lesson; open: (t: ImTarget) => void } | null>(null);

/** The open function, or null when the lesson has no IM layer (an uploaded PDF). */
export const useImNotes = () => useContext(Ctx);

export function ImNotesProvider({ lesson, children }: { lesson: U3Lesson; children: ReactNode }) {
  const [target, setTarget] = useState<ImTarget | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback((t: ImTarget) => {
    opener.current = document.activeElement as HTMLElement | null;
    setTarget(t);
  }, []);
  const close = useCallback(() => {
    setTarget(null);
    opener.current?.focus?.();
  }, []);
  return (
    <Ctx.Provider value={{ lesson, open }}>
      <ImagesCtx.Provider value={lesson.images ?? {}}>
        {children}
        {target && <ImPanel lesson={lesson} target={target} onNavigate={setTarget} onClose={close} />}
      </ImagesCtx.Provider>
    </Ctx.Provider>
  );
}

/** A button that opens IM's notes at one place. Renders nothing for lessons without IM's layer. */
export function ImButton({ target: asked, label: askedLabel, className = '' }: { target: ImTarget; label: string; className?: string }) {
  const im = useImNotes();
  if (!im) return null;
  let target = asked;
  let label = askedLabel;
  if ('activity' in asked) {
    const act = im.lesson.im.activities.find((a) => a.id === asked.activity);
    if (!act) return null;
    // IM has nothing in that section for this activity: open the activity's notes instead.
    // "Supports" from a language panel means IM's English learner supports, not only disability supports.
    const missing = asked.section === 'supports' ? act.ell.length === 0 : asked.section && !hasSection(act, asked.section);
    if (missing) {
      target = { activity: act.id };
      label = `IM’s notes for ${act.id}`;
    }
  }
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        im.open(target);
      }}
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-ink hover:bg-surface-accent transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-thinking)] [&_svg]:h-3.5 [&_svg]:w-3.5 ${className}`}
    >
      {Icon.book}
      {label}
    </button>
  );
}

function hasSection(a: U3Lesson['im']['activities'][number], k: ImSection) {
  switch (k) {
    case 'purpose':
      return a.narrative.length > 0;
    case 'launch':
      return a.launch.length > 0;
    case 'task':
      return a.task.length > 0;
    case 'response':
      return !!a.response?.length;
    case 'misconceptions':
      return a.misconceptions.length > 0;
    case 'synthesis':
      return a.synthesis.length > 0;
    case 'supports':
      return a.ell.length + a.access.length > 0;
    case 'extension':
      return !!a.extension;
  }
}

function ImPanel({ lesson, target, onNavigate, onClose }: { lesson: U3Lesson; target: ImTarget; onNavigate: (t: ImTarget) => void; onClose: () => void }) {
  const { im } = lesson;
  const body = useRef<HTMLDivElement>(null);
  const isLesson = 'lesson' in target;
  const act = !isLesson ? im.activities.find((a) => a.id === target.activity) ?? null : null;
  const prefix = isLesson ? 'im-lesson' : `im-${act?.id.replace('.', '-')}`;
  const section = target.section;

  // Open at the section asked for, and mark it for a moment so the eye lands there.
  useEffect(() => {
    const root = body.current;
    if (!root) return;
    if (!section) {
      root.scrollTop = 0;
      return;
    }
    const el = root.querySelector<HTMLElement>(`#${prefix}-${section}`);
    if (!el) return;
    if (el.tagName === 'DETAILS') (el as HTMLDetailsElement).open = true;
    root.scrollTop = el.offsetTop - 12;
    el.classList.add('im-flash');
    const t = setTimeout(() => el.classList.remove('im-flash'), 1600);
    return () => clearTimeout(t);
  }, [prefix, section]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const jump = isLesson
    ? LESSON_SECTIONS.filter((x) => x.key !== 'cool-down' || im.coolDown.task)
    : ACT_SECTIONS.filter((x) => act && hasSection(act, x.key));
  const title = isLesson ? `${im.code} ${im.title}` : act ? `${act.id} ${act.title}` : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end bg-[rgba(26,25,22,0.35)] md:bg-[rgba(26,25,22,0.12)]"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <style>{`.im-flash{outline:2px solid var(--color-thinking);outline-offset:6px;border-radius:6px;transition:outline-color 1.2s}`}</style>
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`IM’s notes: ${title}`}
        className="flex w-full max-h-[86vh] flex-col rounded-t-2xl bg-card shadow-xl md:h-full md:max-h-none md:w-[480px] md:rounded-none md:border-l md:border-line"
      >
        <header className="border-b border-line px-5 pt-4 pb-3 space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint">IM’s notes · as IM wrote them</p>
              <p className="mt-0.5 text-[1.05rem] leading-snug text-ink" style={{ fontFamily: 'var(--font-dm-serif), serif' }}>
                {title}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close IM’s notes"
              autoFocus
              className="shrink-0 rounded-full p-1.5 text-ink-muted hover:bg-surface hover:text-ink cursor-pointer [&_svg]:h-4 [&_svg]:w-4"
            >
              {Icon.x}
            </button>
          </div>
          {/* Where else to go, without closing: the lesson and each activity. */}
          <nav aria-label="IM lesson parts" className="flex flex-wrap gap-1">
            <PartTab on={isLesson} onClick={() => onNavigate({ lesson: true })}>
              Lesson
            </PartTab>
            {im.activities.map((a) => (
              <PartTab key={a.id} on={act?.id === a.id} onClick={() => onNavigate({ activity: a.id, section: !isLesson && section && hasSection(a, section as ImSection) ? (section as ImSection) : undefined })} title={a.title}>
                {a.id}
              </PartTab>
            ))}
          </nav>
          <nav aria-label="Sections" className="flex flex-wrap gap-x-3 gap-y-1">
            {jump.map((x) => (
              <button
                key={x.key}
                type="button"
                onClick={() => onNavigate(isLesson ? { lesson: true, section: x.key as LessonSection } : { activity: act!.id, section: x.key as ImSection })}
                className={`text-[11px] font-semibold cursor-pointer underline-offset-2 hover:underline ${section === x.key ? 'text-ink underline' : 'text-ink-muted'}`}
              >
                {x.label}
              </button>
            ))}
          </nav>
        </header>
        <div ref={body} className="relative flex-1 overflow-y-auto px-5 py-4">
          {isLesson ? <LessonNotes lesson={lesson} prefix={prefix} /> : act ? <U3ActivityNotes a={act} idPrefix={prefix} /> : null}
          <div className="mt-6">
            <ImCredit />
          </div>
        </div>
      </aside>
    </div>
  );
}

function PartTab({ on, onClick, title, children }: { on: boolean; onClick: () => void; title?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-current={on ? 'true' : undefined}
      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer transition-colors ${
        on ? 'bg-ink text-card' : 'border border-line text-ink-muted hover:text-ink'
      }`}
    >
      {children}
    </button>
  );
}

function LessonNotes({ lesson, prefix }: { lesson: U3Lesson; prefix: string }) {
  const { im } = lesson;
  const lab = 'block text-[10px] font-semibold uppercase tracking-[0.1em] text-ink-faint mb-1.5';
  return (
    <div className="space-y-5 text-[14px] leading-relaxed text-ink">
      <section id={`${prefix}-goals`}>
        <span className={lab}>Learning goals</span>
        <IMLines lines={im.goals.map((g) => g.text)} />
      </section>
      <section id={`${prefix}-narrative`}>
        <span className={lab}>Lesson narrative</span>
        <IMLines lines={im.narrative} />
      </section>
      <section id={`${prefix}-lesson-synthesis`}>
        <span className={lab}>Lesson synthesis</span>
        <IMLines lines={im.lessonSynthesis} />
      </section>
      {im.coolDown.task && (
        <section id={`${prefix}-cool-down`}>
          <span className={lab}>
            Cool-down{im.coolDown.title ? `: ${im.coolDown.title}` : ''}
            {im.coolDown.minutes ? ` · ${im.coolDown.minutes} min` : ''}
          </span>
          <IMLines lines={im.coolDown.task} />
          {im.coolDown.response && (
            <>
              <span className={`${lab} mt-3`}>Student response</span>
              <IMLines lines={im.coolDown.response} />
            </>
          )}
        </section>
      )}
      <section id={`${prefix}-summary`}>
        <span className={lab}>Student lesson summary</span>
        <IMLines lines={im.summary} />
      </section>
    </div>
  );
}

/** Under IM's lesson synthesis shown in a tool: IM's credit, and the way to IM's full text. */
export function ImSynthesisCredit({ omitted }: { omitted?: boolean }) {
  return (
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
      <ImButton target={{ lesson: true, section: 'lesson-synthesis' }} label={omitted ? 'IM’s lesson synthesis, with its table and images' : 'IM’s lesson synthesis'} />
      <p className="text-[10px] text-ink-faint">IM 6–8 Math, CC BY 4.0, as IM wrote it.</p>
    </div>
  );
}
