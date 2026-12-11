'use client';

/**
 * The planning view (/plan/<code>): DSST's Lesson Intellectual Preparation Protocol on a
 * phone, for one Unit 3 lesson. v1.3.0 follows DSST's Dec 4 edits (tracker #1–#26):
 *
 *   1 Understand the End Goal            the lesson pathway, key ideas, IM's lesson synthesis
 *   2 Content Language Objective(s)      Learning Goals, Language Demands, frames, then the teacher's CLO
 *   3 Do the Cool-Down                   the task, then the teacher's exemplar response
 *   4 Planning for Lesson Activities     the crux by default; for each activity, cards 4A–4F
 *   5 Lesson synthesis                   kept from v1.2.0 as it was
 *   6 Planning record                    print, copy, download: every input, in flow order
 *
 * Lesson content is read-only (IM, Premo and plan layers, plus content/u3/v13). The teacher's
 * work is PlanState (src/types/plan.ts), saved only through src/lib/persistence/planStore.ts.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import type { U3Lesson } from '@/lib/u3/types';
import type { PlanLesson, RehearsalCard } from '@/lib/u3/planTypes';
import type { V13Activity, V13Exemplar } from '@/lib/u3/v13Types';
import type { WidaLevel } from '@/lib/eld/types';
import { bandForLevel } from '@/lib/eld/types';
import { HOME_FALLBACK, HOME_FIRST, LEVELS, TIER_WORDS, levelName, tierOf } from '@/lib/prep/levelTiers';
import { findRoutine, routineTitle } from '@/lib/u3/routines';
import { getV13 } from '@/lib/u3/v13Content';
import { planToPathway } from '@/lib/u3/toPathway';
import { ImagesCtx, IMLines, MathText, type TableFill } from '@/components/u3/MathText';
import { SECTIONS, sectionOfActCard, sectionOfSlot, sectionOfStep, type Section } from '@/lib/sections';
import U3ActivityNotes, { U3RoutineNotes } from '@/components/u3/U3ActivityNotes';
import { ImCredit } from '@/components/u3/U3Notice';
import LessonPathway from '@/components/tools/LessonPathway';
import { VERSION_FULL } from '@/lib/version';
import { load, save } from '@/lib/persistence/planStore';
import { ACT_CARDS, freshAct, freshPlan, type ActCard, type ActPlan, type CompletionKey, type PlanState, type StepKey } from '@/types/plan';
import SubmitReveal, { PRIVACY_HINT, WhyHow } from './SubmitReveal';
import { Check, Icon, Sheet, SheetTop, cx } from '@/components/prep/parts';
import s from '@/components/prep/prep.module.css';
import p from './plan.module.css';

const STEPS: { key: StepKey; name: string; min: number }[] = [
  { key: 'endGoal', name: 'Understand the End Goal', min: 3 },
  { key: 'clo', name: 'Content Language Objective(s)', min: 4 },
  { key: 'coolDown', name: 'Do the Cool-Down', min: 4 },
  { key: 'activities', name: 'Planning for Lesson Activities', min: 12 },
  { key: 'lessonSynthesis', name: 'Lesson synthesis', min: 2 },
  { key: 'record', name: 'Planning record', min: 1 },
];
/** Cards 4A–4F take about this long per activity (an estimate, not a limit). */
const PER_ACTIVITY = 12;

const CARD_NAME: Record<ActCard, string> = {
  '4A': 'Craft the Exemplar',
  '4B': 'Anticipate Misconceptions',
  '4C': 'Launch Activity with 3 Reads',
  '4D': 'Monitor During Activity',
  '4E': 'Facilitate Activity Synthesis',
  '4F': 'Rehearsal',
};
/** #24: the IM text each card's button opens, verbatim with credit. */
const IM_TEXT = { overview: 'IM activity overview', launch: 'IM launch', synth: 'IM activity synthesis' } as const;
type ImPart = keyof typeof IM_TEXT;

const SLOT = { 'warm-up': 'Warm-up', activity: 'Activity', optional: 'Optional', 'cool-down': 'Cool-down' } as const;
const BANDS = ['emerging', 'developing', 'expanding'] as const;
const BAND_LEVELS = { emerging: 'Levels 1–2', developing: 'Levels 3–4', expanding: 'Levels 5–6' } as const;
const HOME: Record<'lower' | 'higher', string> = { lower: HOME_FIRST, higher: HOME_FALLBACK };
const BEING_UPDATED = 'Premo’s version of this card is being updated for this lesson. Your own work still saves and prints.';

/** The teacher's self-check after each reveal, by kind of card. Plain criteria a coach can follow up on. */
const SELF_CHECKS = {
  clo: ['Mine names the math students will learn', 'Mine says how students will communicate it (say, write, explain)', 'Mine uses today’s math words'],
  exemplar: ['My answer is correct', 'Mine uses the sentence frame', 'Mine uses today’s math words'],
  misconceptions: ['My errors are specific to this task', 'My back pocket questions ask; they don’t give the answer'],
  read: ['Mine matches what this read is for'],
  monitor: ['My criteria for success are about the language students use', 'My grouping says who talks with whom', 'The strategies I’ll monitor match the ones from 4A'],
  synthesis: ['My stamp states the activity’s key idea', 'My prompts connect students’ strategies to the stamp', 'My stamp uses today’s math words'],
  response: ['My response asks a question', 'It sends the student back to the task or the representation'],
} as const;
const selfCheckKind = (key: string): keyof typeof SELF_CHECKS =>
  key === 'clo'
    ? 'clo'
    : key === 'coolDown' || key.endsWith(':4A')
      ? 'exemplar'
      : key.endsWith(':4B')
        ? 'misconceptions'
        : key.includes(':4C:')
          ? 'read'
          : key.endsWith(':4D')
            ? 'monitor'
            : key.endsWith(':4E')
              ? 'synthesis'
              : 'response';
/** 4B rows as one line each, for the first-try snapshot. */
const rowsText = (rows: { error: string; bpq: string }[]) =>
  rows
    .filter((r) => r.error.trim() || r.bpq.trim())
    .map((r) => `${r.error.trim() || '—'} → ${r.bpq.trim() || '—'}`)
    .join('\n');

/** Today as "Dec 11, 2026", as the version label writes dates. */
const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const levelsLine = (ls: readonly number[]) => (ls.length === 1 ? `WIDA level: ${ls[0]}` : `WIDA levels: ${ls.length ? ls.join(', ') : 'not set'}`);
const listOf = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
/** A say-line in curly double quotes; quotes inside it become single, so they never double up. */
const q = (t: string) => `“${t.replace(/^[“"]|[”"]$/g, '').replace(/“/g, '‘').replace(/”/g, '’')}”`;
const levelChip = (l: WidaLevel) => `Level ${levelName(l).replace(/^\d+ · /, `${l} · `)}`;
/** Plain text for the copied record: fractions as a/b, mixed numbers as 16 2/3. */
const plain = (t: string) =>
  t
    .replace(/(\d)\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1 $2/$3')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
    .replace(/\\boldcdot/g, '·')
    .replace(/\\\(|\\\)/g, '');

/** A board line with its math words in bold rather than quotation marks (Elena, Dec 1). */
function BoardLine({ text }: { text: string }) {
  const parts = text.split(/“([^”]+?)([.,]?)”/g);
  return <>{parts.map((x, i) => (i % 3 === 1 ? <b key={i}>{x}</b> : <span key={i}>{x}</span>))}</>;
}

/** R11: a section's label in its one color (src/lib/sections.ts). */
function SecTag({ sec }: { sec: Section | null }) {
  return sec ? <span className={cx(p.sec, p[`sec_${sec}`])}>{SECTIONS[sec]}</span> : null;
}
const secCls = (sec: Section | null) => (sec ? cx(p.secCard, p[`sec_${sec}`]) : undefined);

/** A band's language supports: the entry support first, then the word bank where there is one. */
function SupportList({ x, big }: { x: { supports?: string[]; frame?: string; bank?: string[] }; big?: string }) {
  const sup = x.supports?.length ? x.supports : x.frame ? [x.frame] : [];
  return (
    <>
      {sup.map((f, i) => (
        <span key={i} className={cx(s.frame, big)}>
          <MathText>{f}</MathText>
        </span>
      ))}
      {x.bank && x.bank.length > 0 && (
        <span className={cx(s.small, big)}>
          <b>Word bank:</b> {x.bank.join(' · ')}
        </span>
      )}
    </>
  );
}

function Lines({ xs, quote }: { xs: string[]; quote?: boolean }) {
  return (
    <ul className={s.clean}>
      {xs.map((x, i) => (
        <li key={i}>
          <MathText>{quote ? q(x) : x}</MathText>
        </li>
      ))}
    </ul>
  );
}

/**
 * #11, #12: the correct answer (IM's, verbatim) and "A Strong Sentence". On the fallback path
 * the teacher gets IM's response, a blank frame and a reflection question instead.
 */
function ExemplarView({ ex }: { ex: V13Exemplar }) {
  return (
    <div className={s.stack} style={{ gap: 8 }}>
      <div className={s.flat}>
        <span className={s.lab}>Correct answer · IM’s response</span>
        <IMLines lines={ex.imResponse} />
      </div>
      {ex.path === 'im' && <span className={cx(s.muted, s.small)}>IM’s response already uses today’s language demands and sentence frame.</span>}
      {ex.path === 'generated' && ex.strongSentence && (
        <div className={s.respond}>
          <span className={s.lab}>A Strong Sentence</span>
          <p style={{ fontWeight: 600, margin: 0 }}>
            <MathText>{ex.strongSentence}</MathText>
          </p>
        </div>
      )}
      {ex.path === 'fallback' && (
        <div className={s.respond}>
          {ex.frame && (
            <span className={s.frame}>
              <MathText>{ex.frame}</MathText>
            </span>
          )}
          <p className={s.small} style={{ margin: 0 }}>
            <MathText>{ex.reflection ?? ''}</MathText>
          </p>
        </div>
      )}
    </div>
  );
}

export default function PlanApp({ lesson, plan }: { lesson: U3Lesson; plan: PlanLesson }) {
  const code = lesson.im.code;
  const cruxId = lesson.premo.crux;
  const [initial, setInitial] = useState<PlanState | null>(null);
  useEffect(() => {
    let live = true;
    load(code, cruxId).then(
      (x) => live && setInitial(x ?? freshPlan(cruxId)),
      () => live && setInitial(freshPlan(cruxId)),
    );
    return () => {
      live = false;
    };
  }, [code, cruxId]);
  if (!initial) return <main style={{ maxWidth: 560, margin: '0 auto', padding: 24, color: 'var(--color-ink-muted)' }}>Loading your plan…</main>;
  return <Planner lesson={lesson} plan={plan} initial={initial} />;
}

function Planner({ lesson, plan, initial }: { lesson: U3Lesson; plan: PlanLesson; initial: PlanState }) {
  const { im, premo } = lesson;
  const code = im.code;
  const cruxId = premo.crux;
  const v13 = getV13(code);
  const [st, setSt] = useState<PlanState>(initial);
  const [sheet, setSheet] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // ------------------------------------------------------------- saving (#20)
  // Shortly after typing stops, on blur and Submit (SubmitReveal calls onSave), and when the
  // page is hidden or closed. Every save goes through planStore.
  const stRef = useRef(st);
  stRef.current = st;
  const dirty = useRef(false);
  const flush = useCallback(() => {
    dirty.current = false;
    void save(code, stRef.current);
  }, [code]);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    dirty.current = true;
    const t = setTimeout(flush, 500);
    return () => clearTimeout(t);
  }, [st, flush]);
  useEffect(() => {
    const onHide = () => dirty.current && flush();
    const onVis = () => document.visibilityState === 'hidden' && onHide();
    window.addEventListener('pagehide', onHide);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener('pagehide', onHide);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [flush]);

  const update = useCallback((patch: Partial<PlanState> | ((x: PlanState) => Partial<PlanState>)) => {
    setSt((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) }));
  }, []);
  const toggle = (field: 'shown' | 'said' | 'ticks' | 'flags', k: string) => update((x) => ({ [field]: { ...x[field], [k]: !x[field][k] } }));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const levels = st.levels;
  const actIm = (id: string) => im.activities.find((a) => a.id === id);
  const actPlan = (id: string) => plan.activities.find((a) => a.id === id);
  const actV = (id: string): V13Activity | undefined => v13?.activities[id];
  const rcard = (id: string, kind: RehearsalCard['kind']) => plan.rehearsal?.find((c) => c.activityId === id && c.kind === kind);
  const chosen = useMemo(() => im.activities.filter((a) => st.activitiesSelected.includes(a.id)).map((a) => a.id), [im.activities, st.activitiesSelected]);
  const crux = actIm(cruxId)!;
  const hasCool = (im.coolDown.task ?? []).length > 0;

  const actOf = (id: string): ActPlan => st.act[id] ?? freshAct();
  const setAct = (id: string, fn: (a: ActPlan) => Partial<ActPlan>) =>
    update((x) => {
      const a = x.act[id] ?? freshAct();
      return { act: { ...x.act, [id]: { ...a, ...fn(a) } } };
    });
  /** Opens a reveal once, keeping the teacher's text as it was at that moment (their unaided first try). */
  const revealer = (key: string, snaps: Record<string, string> = {}) => (withInput: boolean) =>
    update((x) =>
      x.reveals[key]
        ? {}
        : {
            reveals: { ...x.reveals, [key]: { revealedAt: new Date().toISOString(), withInput } },
            firstTry: { ...x.firstTry, ...Object.fromEntries(Object.entries(snaps).map(([k, v]) => [k, v.trim()])) },
          },
    );
  /** The teacher's own check of their work against Premo's, shown once the reveal is open. */
  const selfCheck = (key: string) => {
    const items = SELF_CHECKS[selfCheckKind(key)];
    return (
      <div className={cx(s.stack, p.selfCheck)} style={{ gap: 4 }}>
        <span className={s.lab}>Check yours</span>
        <div className={s.checks}>
          {items.map((t, i) => (
            <Check key={i} on={!!st.ticks[`sc:${key}#${i}`]} onClick={() => toggle('ticks', `sc:${key}#${i}`)}>
              {t}
            </Check>
          ))}
        </div>
      </div>
    );
  };
  /** "Flag for my coach", with an optional question, on every step and card. */
  const flagBox = (key: string) => {
    const f = st.coachFlags[key];
    return (
      <div className={cx(s.stack, p.flagBox)} style={{ gap: 6 }}>
        <button
          type="button"
          className={s.flagbtn}
          aria-pressed={!!f?.on}
          onClick={() => update((x) => ({ coachFlags: { ...x.coachFlags, [key]: { on: !x.coachFlags[key]?.on, note: x.coachFlags[key]?.note ?? '' } } }))}
        >
          {Icon.flag}
          {f?.on ? 'Flagged for my coach' : 'Flag for my coach'}
        </button>
        {f?.on && (
          <>
            <textarea
              aria-label="Your question for your coach"
              placeholder="Your question for your coach (optional)"
              value={f.note}
              onChange={(e) => update((x) => ({ coachFlags: { ...x.coachFlags, [key]: { on: true, note: e.target.value } } }))}
              onBlur={flush}
            />
            <span className={cx(s.muted, s.small)}>{PRIVACY_HINT}</span>
          </>
        )}
      </div>
    );
  };
  const fill = (key: string, answers?: string[] | null, check?: boolean): TableFill => ({
    key,
    answers,
    check,
    values: st.cells,
    onChange: (cell, value) => update((x) => ({ cells: { ...x.cells, [cell]: value } })),
  });

  const minutes = (k: StepKey, min: number) => (k === 'activities' ? PER_ACTIVITY * Math.max(1, chosen.length) : min);
  const total = STEPS.reduce((n, x) => n + minutes(x.key, x.min), 0);
  const stepIdx = Math.max(0, STEPS.findIndex((x) => x.key === st.step));

  // Step 4's place: "select", or "<activity>:<card>" for a chosen activity.
  const seq = useMemo(() => ['select', ...chosen.flatMap((id) => ACT_CARDS.map((c) => `${id}:${c}`))], [chosen]);
  const curIdx = Math.max(0, seq.indexOf(st.actCursor));
  const cursor = seq[curIdx];

  const go = (k: StepKey) => {
    update({ view: 'step', step: k });
    window.scrollTo(0, 0);
  };
  const goCursor = (c: string) => {
    update({ actCursor: c });
    window.scrollTo(0, 0);
  };
  const complete = (x: PlanState, k: CompletionKey): CompletionKey[] => (x.completion.includes(k) ? x.completion : [...x.completion, k]);

  // ------------------------------------------------------------- shared pieces
  const imButton = (part: ImPart, id: string) => (
    <button type="button" className={p.imBtn} onClick={() => setSheet(`im:${part}:${id}`)}>
      {Icon.book} {IM_TEXT[part]}
    </button>
  );
  /** IM's full notes for an activity (task, response, misconceptions, supports), as in v1.2.0. */
  const notesButton = (id: string, label = 'IM’s notes') => (
    <button type="button" className={p.imBtn} onClick={() => setSheet(`act:${id}`)}>
      {Icon.book} {label}
    </button>
  );
  /** A routine IM lists, opening IM's routine notes where the catalog has it. */
  const routineChip = (name: string) =>
    findRoutine(name) ? (
      <button key={name} type="button" className={cx(s.pill, s.pillAct, s.pillBtn)} onClick={() => setSheet(`rt:${name}`)}>
        {routineTitle(name)} ⓘ
      </button>
    ) : (
      <span key={name} className={cx(s.pill, s.pillAct)}>
        {name}
      </span>
    );
  const beingUpdated = <p className={p.beingUpdated}>{BEING_UPDATED}</p>;
  const framesBox = (
    <div className={s.stack} style={{ gap: 4 }}>
      <span className={s.lab}>Sentence frames · WIDA levels 3–4</span>
      {(v13?.frames.length ? v13.frames : (plan.crux.release.byBand.developing.supports ?? [plan.crux.release.byBand.developing.frame]).slice(0, 2)).map((f, i) => (
        <span key={i} className={s.frame}>
          <MathText>{f}</MathText>
        </span>
      ))}
    </div>
  );
  /** R5/R6: the crux supports for the class's levels. With no levels picked, a prompt (#13) and all three bands. */
  const supportsByLevel = () => {
    const bands = levels.length ? BANDS.filter((b) => levels.some((l) => bandForLevel(l) === b)) : [...BANDS];
    return (
      <div className={s.stack} style={{ gap: 6 }}>
        <span className={s.lab}>Language supports by level</span>
        {!levels.length && (
          <button type="button" className={cx(s.flat, s.small)} style={{ textAlign: 'left' }} onClick={() => setSheet('wida')}>
            Select WIDA levels for your class to see the supports for your students. All levels show until you do.
          </button>
        )}
        <div className={s.prof}>
          {bands.map((b) => {
            const x = plan.crux.release.byBand[b];
            const ls = levels.filter((l) => bandForLevel(l) === b);
            const tier = ls.length ? tierOf(Math.min(...ls) as WidaLevel) : null;
            return (
              <div key={b} className={s.pc}>
                <span className={cx(s.lv, p.secLab, p.sec_language)}>{ls.length ? `${ls.length > 1 ? 'Levels' : 'Level'} ${ls.join(' and ')}` : BAND_LEVELS[b]}</span>
                {tier && <span className={cx(s.muted, s.small)}>{TIER_WORDS[tier].frame}:</span>}
                <SupportList x={x} />
                {tier !== 'lower' && x.stretch && (
                  <span className={s.small}>
                    <b>Stretch:</b> <MathText>{x.stretch}</MathText>
                  </span>
                )}
                {x.nonverbal && (
                  <span className={s.small}>
                    <b>{tier ? TIER_WORDS[tier].nonverbal : 'Without words'}:</b> <MathText>{x.nonverbal}</MathText>
                  </span>
                )}
                <span className={cx(s.muted, s.small)}>{HOME[tier ?? 'lower']}</span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ------------------------------------------------------------- Step 1
  const pathway = useMemo(() => planToPathway(lesson, plan, v13), [lesson, plan, v13]);
  const stepGoal = () => (
    <div className={s.stackLg}>
      <section className={cx(p.contentBlock, s.stack)}>
        <p className={p.goalSans}>
          <MathText>{premo.goal}</MathText>
        </p>
        <p className={p.supporting}>
          <MathText>{plan.story}</MathText>
        </p>
      </section>
      {/* #4, #1, #2, #3: the coach suite's pathway, fed from this lesson's own content. */}
      <LessonPathway
        lesson={pathway.data}
        teacherView={{
          keyIdeas: pathway.keyIdeas,
          close: (
            <div className={s.stack} style={{ gap: 6 }}>
              <span className={s.lab}>Lesson synthesis · IM</span>
              <IMLines lines={v13?.lessonSynthesis.length ? v13.lessonSynthesis : im.lessonSynthesis} />
              <ImCredit />
            </div>
          ),
        }}
      />
      {hasCool && (
        <p className={cx(s.flat, s.small)}>
          <b>
            Cool-down · {v13?.coolDown.minutes ?? im.coolDown.minutes ?? 5} min
            {v13?.coolDown.type ? ` · ${v13.coolDown.type}` : ''}
          </b>{' '}
          {im.coolDown.title}
        </p>
      )}
      <section className={cx(s.card, s.stack)}>
        <span className={s.eyebrow}>IM’s notes for each activity</span>
        <span className={cx(s.muted, s.small)}>Tap an activity for IM’s full notes: the task, the response, misconceptions and supports.</span>
        {im.activities.map((a) => (
          <div key={a.id} className={s.row}>
            {notesButton(a.id, `${a.id} ${a.title}`)}
            {a.id === cruxId && <span className={cx(s.pill, s.pillCrux)}>Crux</span>}
            {a.routines.map(routineChip)}
          </div>
        ))}
        <details className={s.more}>
          <summary>IM’s lesson narrative</summary>
          <div className={s.stack}>
            <IMLines lines={im.narrative} />
            <p className={cx(s.small, s.muted)}>
              <b>Builds on:</b> <MathText>{plan.previous}</MathText>
            </p>
          </div>
        </details>
      </section>
    </div>
  );

  // ------------------------------------------------------------- Step 2
  const stepClo = () => (
    <div className={s.stackLg}>
      <section className={cx(s.card, s.stack)}>
        <span className={s.eyebrow}>Learning Goals · IM</span>
        <Lines xs={v13?.learningGoals.length ? v13.learningGoals : im.goals.map((g) => g.text)} />
      </section>
      <section className={cx(s.card, s.stack)}>
        <span className={s.eyebrow}>Language Demands</span>
        <dl className={s.kv}>
          {plan.clo.demand && (
            <>
              <dt>Students must communicate</dt>
              <dd>
                <MathText>{plan.clo.demand}</MathText>
              </dd>
            </>
          )}
          <dt>Function</dt>
          <dd>{plan.clo.functions?.length ? plan.clo.functions.join(' + ') : plan.clo.function.replace(/^./, (x) => x.toUpperCase())}</dd>
          <dt>Mode</dt>
          <dd>{plan.clo.mode.replace(/^./, (x) => x.toUpperCase())}</dd>
          <dt>Math words (success criteria)</dt>
          <dd>{listOf(plan.clo.precise)}</dd>
          {plan.clo.mortar?.length > 0 && (
            <>
              <dt>Connecting words</dt>
              <dd>{listOf(plan.clo.mortar)}</dd>
            </>
          )}
          {plan.clo.informal.length > 0 && (
            <>
              <dt>Everyday words, fine today</dt>
              <dd>{listOf(plan.clo.informal)}</dd>
            </>
          )}
        </dl>
      </section>
      <section className={cx(s.card, s.stack, secCls('language'))}>
        <span className={s.eyebrow}>Language Supports</span>
        {framesBox}
        <span className={cx(s.muted, s.small)}>Supports for other levels come in Step 4 and on the posted board.</span>
      </section>
      <section className={s.stack}>
        <div className={s.row}>
          <span className={cx(s.pill, s.pillCrux)}>
            Crux · {crux.id} {crux.title}
          </span>
          {notesButton(cruxId)}
        </div>
        <details className={s.more}>
          <summary>The crux task</summary>
          <IMLines lines={crux.task} />
        </details>
        <span className={cx(s.muted, s.small)}>
          From IM’s goal: <MathText>{plan.clo.imGoal}</MathText>
        </span>
      </section>
      <SubmitReveal
        fields={[
          {
            key: 'clo',
            label: 'Based on the above, write your CLO for the day.',
            value: st.clo.teacherDraft,
            onChange: (v) => update({ clo: { teacherDraft: v } }),
            placeholder: 'Content: Students will… Language: Students will…',
            rows: 4,
          },
        ]}
        hasInput={!!st.clo.teacherDraft.trim()}
        revealed={st.reveals.clo}
        onReveal={revealer('clo', { clo: st.clo.teacherDraft })}
        onSave={flush}
        afterReveal={selfCheck('clo')}
        revealTitle="Premo’s CLO"
        reveal={
          <div className={s.stack} style={{ gap: 6 }}>
            <p style={{ margin: 0 }}>
              <span className={s.lab}>Content </span>
              <MathText>{v13?.clo.content ?? plan.clo.board.content}</MathText>
            </p>
            <p style={{ margin: 0 }}>
              <span className={s.lab}>Language </span>
              <MathText>{v13?.clo.language ?? plan.clo.board.language}</MathText>
            </p>
            <span className={cx(s.muted, s.small)}>Blends IM’s Learning Goals with today’s Language Demands.</span>
          </div>
        }
      />
    </div>
  );

  // ------------------------------------------------------------- Step 3
  const stepCool = () => (
    <div className={s.stackLg}>
      {hasCool ? (
        <section className={cx(s.card, s.stack)}>
          <span className={s.eyebrow}>
            Cool-down · {v13?.coolDown.minutes ?? im.coolDown.minutes ?? 5} min{v13?.coolDown.type ? ` · ${v13.coolDown.type}` : ''} · {im.coolDown.title}
          </span>
          <IMLines lines={im.coolDown.task} fill={fill('cool', im.coolDown.response, !!st.reveals.coolDown)} />
        </section>
      ) : (
        // A project lesson (6.3.17) has no cool-down in IM.
        <section className={cx(s.card, s.stack)}>
          <span className={s.eyebrow}>No cool-down in IM for this lesson</span>
          <p>Write what a strong student would say at the lesson’s closing check. What to look for:</p>
          <p className={s.say}>
            <MathText>{plan.clo.lookFor}</MathText>
          </p>
        </section>
      )}
      {framesBox}
      <SubmitReveal
        fields={[
          {
            key: 'cool',
            label: 'Your exemplar response, including an explanation that uses the language demands and elements of the sentence frame.',
            value: st.coolDown.exemplar,
            onChange: (v) => update({ coolDown: { exemplar: v } }),
            placeholder: 'Your answer and explanation…',
            rows: 4,
          },
        ]}
        hasInput={!!st.coolDown.exemplar.trim() || Object.entries(st.cells).some(([k, v]) => k.startsWith('cool:') && v.trim())}
        revealed={st.reveals.coolDown}
        onReveal={revealer('coolDown', { coolDown: st.coolDown.exemplar })}
        onSave={flush}
        afterReveal={selfCheck('coolDown')}
        revealTitle="Premo’s exemplar"
        reveal={
          v13?.coolDown.exemplar ? (
            <ExemplarView ex={v13.coolDown.exemplar} />
          ) : (
            <>
              {(im.coolDown.response ?? []).length > 0 && (
                <div className={s.flat}>
                  <span className={s.lab}>Correct answer · IM’s response</span>
                  <IMLines lines={im.coolDown.response} />
                </div>
              )}
              {beingUpdated}
            </>
          )
        }
      />
    </div>
  );

  // ------------------------------------------------------------- Step 4
  const stepSelect = () => (
    <div className={s.stack}>
      <p className={cx(s.muted, s.small)}>The crux is checked. Add any other activity you want to plan. Each one runs cards 4A–4F.</p>
      {im.activities.map((a) => {
        const on = st.activitiesSelected.includes(a.id);
        return (
          <button
            key={a.id}
            type="button"
            className={s.toggle}
            aria-pressed={on}
            onClick={() =>
              update((x) => ({
                activitiesSelected: x.activitiesSelected.includes(a.id) ? x.activitiesSelected.filter((y) => y !== a.id) : [...x.activitiesSelected, a.id],
              }))
            }
          >
            <span className={s.stack} style={{ gap: 2 }}>
              <b>
                {a.id} · {a.title}
              </b>
              <span className={cx(s.muted, s.small)}>
                {SLOT[a.slot]} · {a.minutes} min in class · about {PER_ACTIVITY} min to plan
                {a.id === cruxId && (
                  <>
                    {' · '}
                    <span className={p.required}>Crux</span>
                  </>
                )}
              </span>
            </span>
            <span className={s.sw} aria-hidden="true" />
          </button>
        );
      })}
      {!chosen.length && <p className={cx(s.flat, s.small)}>Choose at least one activity to plan.</p>}
      {plan.activities
        .filter((pa) => pa.dependsOn && chosen.includes(pa.id) && !chosen.includes(pa.dependsOn.activityId))
        .map((pa) => (
          <p key={pa.id} className={cx(s.flat, s.small)}>
            <b>
              {pa.id} uses {pa.dependsOn!.activityId}.
            </b>{' '}
            <MathText>{pa.dependsOn!.note}</MathText>
          </p>
        ))}
    </div>
  );

  const taskBox = (id: string, revealedKey: string) => {
    const a = actIm(id)!;
    return (
      <div className={s.flat}>
        <IMLines lines={a.task} fill={fill(`task:${id}`, a.response, !!st.reveals[revealedKey])} />
      </div>
    );
  };

  const card4A = (id: string) => {
    const ap = actOf(id);
    const v = actV(id);
    const k = `${id}:4A`;
    return (
      <>
        {imButton('overview', id)}
        {taskBox(id, k)}
        {framesBox}
        <SubmitReveal
          fields={[
            { key: 'ex', label: 'Write your exemplar response using the sentence frame.', value: ap.exemplar, onChange: (x) => setAct(id, () => ({ exemplar: x })), rows: 4 },
            { key: 'strat', label: 'Anticipate 1–2 strategies students might use.', value: ap.strategies, onChange: (x) => setAct(id, () => ({ strategies: x })) },
          ]}
          hasInput={!!(ap.exemplar.trim() || ap.strategies.trim())}
          revealed={st.reveals[k]}
          onReveal={revealer(k, { [`${k}:ex`]: ap.exemplar, [`${k}:strat`]: ap.strategies })}
          onSave={flush}
          afterReveal={selfCheck(k)}
          revealTitle="Premo’s exemplar"
          reveal={
            <>
              {v?.exemplar ? <ExemplarView ex={v.exemplar} /> : beingUpdated}
              {(v?.strategies.length ? v.strategies : actPlan(id)?.strategies ?? []).length > 0 && (
                <div className={s.flat}>
                  <span className={s.lab}>Strategies to look for · from IM</span>
                  <Lines xs={v?.strategies.length ? v.strategies : actPlan(id)!.strategies} />
                </div>
              )}
            </>
          }
        />
      </>
    );
  };

  /** #17: two columns that stack into one card per row at 375px, so each pair stays together. */
  const pairTable = (rows: { error: string; bpq: string }[], edit?: (i: number, f: 'error' | 'bpq', v: string) => void) => (
    <div className={p.mbTable} role="table" aria-label="Anticipated errors/misconceptions and back pocket questions">
      <div className={p.mbHead} role="row">
        <span role="columnheader">Anticipated error/misconception</span>
        <span role="columnheader">Back pocket question</span>
      </div>
      {rows.map((r, i) => (
        <div key={i} className={p.mbRow} role="row">
          {(['error', 'bpq'] as const).map((f) => (
            <div key={f} className={p.mbCell} role="cell">
              <span className={p.mbCellLab}>{f === 'error' ? 'Anticipated error/misconception' : 'Back pocket question'}</span>
              {edit ? (
                <textarea aria-label={`${f === 'error' ? 'Anticipated error/misconception' : 'Back pocket question'}, row ${i + 1}`} value={r[f]} onChange={(e) => edit(i, f, e.target.value)} onBlur={flush} />
              ) : (
                <p>
                  <MathText>{f === 'bpq' ? q(r[f]) : r[f]}</MathText>
                </p>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );

  const premoPairs = (id: string): { error: string; bpq: string }[] => {
    const v = actV(id);
    if (v?.pairs.length) return v.pairs;
    // Before the activity's v1.3.0 content: v1.2.0's lists, paired where the counts match.
    const pa = actPlan(id);
    if (!pa) return [];
    return pa.misconceptions.length === pa.backPocket.length ? pa.misconceptions.map((e, i) => ({ error: e, bpq: pa.backPocket[i] })) : [];
  };

  const card4B = (id: string) => {
    const ap = actOf(id);
    const k = `${id}:4B`;
    const pairs = premoPairs(id);
    const pa = actPlan(id);
    return (
      <>
        {taskBox(id, `${id}:4A`)}
        <SubmitReveal
          inputs={
            <div className={s.stack} style={{ gap: 6 }}>
              {pairTable(ap.misconceptions, (i, f, v) => setAct(id, (a) => ({ misconceptions: a.misconceptions.map((r, j) => (j === i ? { ...r, [f]: v } : r)) })))}
              <button type="button" className={cx(s.btn, s.sm)} style={{ justifySelf: 'start' }} onClick={() => setAct(id, (a) => ({ misconceptions: [...a.misconceptions, { error: '', bpq: '' }] }))}>
                Add row
              </button>
              <span className={cx(s.muted, s.small)}>{PRIVACY_HINT}</span>
            </div>
          }
          hasInput={ap.misconceptions.some((r) => r.error.trim() || r.bpq.trim())}
          revealed={st.reveals[k]}
          onReveal={revealer(k, { [k]: rowsText(ap.misconceptions) })}
          onSave={flush}
          afterReveal={selfCheck(k)}
          revealTitle="Premo’s misconceptions and back pocket questions"
          reveal={
            pairs.length ? (
              pairTable(pairs)
            ) : pa ? (
              <>
                <span className={s.lab}>Anticipated errors/misconceptions</span>
                <Lines xs={[...pa.misconceptions, ...pa.barriers]} />
                <span className={s.lab}>Back pocket questions</span>
                <Lines xs={pa.backPocket} quote />
              </>
            ) : (
              beingUpdated
            )
          }
        />
      </>
    );
  };

  const READS = [
    { key: 'r1', ask: 'What’s the context or situation?', reveal: 'What to listen for about the context' },
    { key: 'r2', ask: 'What am I given (the numbers), and what am I asked to figure out?', reveal: 'What the numbers represent and what students solve for' },
    { key: 'r3', ask: 'What are some strategies we could use?', reveal: 'What to listen for, including strategies' },
  ] as const;

  const card4C = (id: string) => {
    const ap = actOf(id);
    const v = actV(id);
    const launch = rcard(id, 'rounds');
    const reads = v?.reads ?? (id === cruxId ? { r1: plan.crux.threeReads[0]?.listenFor ?? '', r2: plan.crux.threeReads[1]?.listenFor ?? '', r3: plan.crux.threeReads[2]?.listenFor ?? '' } : null);
    return (
      <>
        {imButton('launch', id)}
        <p className={s.prompt} style={{ fontSize: 19, margin: 0 }}>
          Launch the task with three reads.
        </p>
        <button type="button" className={p.imBtn} onClick={() => setSheet('rt:MLR6: Three Reads')}>
          Refresher: what each read is for
        </button>
        <WhyHow why={launch?.why && <MathText>{launch.why}</MathText>} how={launch?.runIt?.length ? <Lines xs={launch.runIt} /> : undefined} />
        <div className={s.flat}>
          <IMLines lines={actIm(id)!.task} />
        </div>
        {READS.map((r, i) => {
          const k = `${id}:4C:${r.key}`;
          const prev = i ? st.reveals[`${id}:4C:${READS[i - 1].key}`] : true;
          return (
            <section key={r.key} className={s.stack} style={{ gap: 6 }}>
              <span className={s.lab}>Read {i + 1}</span>
              <SubmitReveal
                locked={!prev}
                lockedNote={`Read ${i + 1} opens after you submit Read ${i}.`}
                fields={[{ key: r.key, label: r.ask, value: ap.reads[r.key], onChange: (x) => setAct(id, (a) => ({ reads: { ...a.reads, [r.key]: x } })) }]}
                hasInput={!!ap.reads[r.key].trim()}
                revealed={st.reveals[k]}
                onReveal={revealer(k, { [k]: ap.reads[r.key] })}
                onSave={flush}
                afterReveal={selfCheck(k)}
                revealTitle={r.reveal}
                reveal={reads?.[r.key] ? <MathText>{reads[r.key]}</MathText> : beingUpdated}
              />
            </section>
          );
        })}
        <details className={s.more} open={!!ap.launchScript.trim() || undefined}>
          <summary>Script your 3 Reads (optional)</summary>
          <textarea
            aria-label="Script your 3 Reads"
            value={ap.launchScript}
            placeholder="Type what you’ll say for each read…"
            onChange={(e) => setAct(id, () => ({ launchScript: e.target.value }))}
            onBlur={flush}
          />
        </details>
      </>
    );
  };

  const card4D = (id: string) => {
    const ap = actOf(id);
    const v = actV(id);
    const k = `${id}:4D`;
    const release = rcard(id, 'release');
    const setM = (f: keyof ActPlan['monitor']) => (x: string) => setAct(id, (a) => ({ monitor: { ...a.monitor, [f]: x } }));
    return (
      <>
        <WhyHow why={release?.why && <MathText>{release.why}</MathText>} how={release?.runIt?.length ? <Lines xs={release.runIt} /> : undefined} />
        <SubmitReveal
          fields={[
            {
              key: 'cfs',
              label: 'Directions and criteria for success for the language students should use in oral and written responses.',
              value: ap.monitor.directionsCfs,
              onChange: setM('directionsCfs'),
            },
            { key: 'grp', label: 'How will students work: solo, partner, group or a mix?', value: ap.monitor.grouping, onChange: setM('grouping') },
            { key: 'mon', label: 'Which specific strategies will you monitor for?', value: ap.monitor.strategies, onChange: setM('strategies'), privacy: true },
          ]}
          hasInput={!!(ap.monitor.directionsCfs.trim() || ap.monitor.grouping.trim() || ap.monitor.strategies.trim())}
          revealed={st.reveals[k]}
          onReveal={revealer(k, { [`${k}:cfs`]: ap.monitor.directionsCfs, [`${k}:grp`]: ap.monitor.grouping, [`${k}:mon`]: ap.monitor.strategies })}
          onSave={flush}
          afterReveal={selfCheck(k)}
          revealTitle="Premo’s plan for monitoring"
          reveal={
            v?.monitor ? (
              <dl className={s.kv}>
                <dt>Directions and criteria for success</dt>
                <dd>
                  <MathText>{v.monitor.directionsCfs}</MathText>
                </dd>
                <dt>How students work</dt>
                <dd>
                  <MathText>{v.monitor.grouping}</MathText>
                </dd>
                <dt>Strategies to monitor for</dt>
                <dd>
                  <MathText>{v.monitor.strategies}</MathText>
                </dd>
              </dl>
            ) : actPlan(id) ? (
              <dl className={s.kv}>
                <dt>How students work</dt>
                <dd>
                  <MathText>{actPlan(id)!.grouping}</MathText>
                </dd>
                <dt>Monitor</dt>
                <dd>
                  <MathText>{actPlan(id)!.monitor}</MathText>
                </dd>
              </dl>
            ) : (
              beingUpdated
            )
          }
        />
        {id === cruxId && supportsByLevel()}
        <details className={s.more} open={!!ap.monitorScript.trim() || undefined}>
          <summary>Your script for sending students to work (optional)</summary>
          <textarea
            aria-label="Your script for sending students to work"
            value={ap.monitorScript}
            placeholder="Type how you’ll send students to work…"
            onChange={(e) => setAct(id, () => ({ monitorScript: e.target.value }))}
            onBlur={flush}
          />
        </details>
      </>
    );
  };

  const card4E = (id: string) => {
    const ap = actOf(id);
    const v = actV(id);
    const k = `${id}:4E`;
    const synth = rcard(id, 'synthesis');
    return (
      <>
        {imButton('synth', id)}
        {id === cruxId && !actIm(id)!.routines.includes(plan.crux.synthesis.routine) && <div className={s.row}>{routineChip(plan.crux.synthesis.routine)}</div>}
        <WhyHow why={synth?.why && <MathText>{synth.why}</MathText>} how={synth?.runIt?.length ? <Lines xs={synth.runIt} /> : undefined} />
        {v?.stamp && (
          <p className={s.small} style={{ margin: 0 }}>
            <b>Key idea students walk away with:</b> <MathText>{v.stamp}</MathText>
          </p>
        )}
        <SubmitReveal
          fields={[
            {
              key: 'prompts',
              label: 'Prompts and connecting questions that push students toward the stamp.',
              value: ap.synthesis.prompts,
              onChange: (x) => setAct(id, (a) => ({ synthesis: { ...a.synthesis, prompts: x } })),
              rows: 4,
            },
            {
              key: 'stamps',
              label: 'The stamp(s) or key idea(s), written with the language demands and the sentence frame.',
              value: ap.synthesis.stamps,
              onChange: (x) => setAct(id, (a) => ({ synthesis: { ...a.synthesis, stamps: x } })),
            },
          ]}
          hasInput={!!(ap.synthesis.prompts.trim() || ap.synthesis.stamps.trim())}
          revealed={st.reveals[k]}
          onReveal={revealer(k, { [`${k}:prompts`]: ap.synthesis.prompts, [`${k}:stamps`]: ap.synthesis.stamps })}
          onSave={flush}
          afterReveal={selfCheck(k)}
          revealTitle="Premo’s prompts and stamps"
          reveal={
            v?.synthesis ? (
              <>
                <span className={s.lab}>Prompts and connecting questions</span>
                <Lines xs={v.synthesis.prompts} quote />
                <span className={s.lab}>Stamp(s)</span>
                <Lines xs={v.synthesis.stamps} />
              </>
            ) : id === cruxId ? (
              <>
                <span className={s.lab}>Prompt</span>
                <Lines xs={[plan.crux.synthesis.prompt]} quote />
                <span className={s.lab}>Listen for</span>
                <Lines xs={[plan.crux.synthesis.sounds]} quote />
                {beingUpdated}
              </>
            ) : (
              beingUpdated
            )
          }
        />
      </>
    );
  };

  /** 4F Option 2: the teacher's 4B errors first, then Premo's, 3–4 in all. */
  const rehearsalErrors = (id: string) => {
    const mine = actOf(id)
      .misconceptions.map((r, i) => ({ ref: `t${i}`, error: r.error.trim(), bpq: r.bpq.trim(), premo: null as string | null }))
      .filter((r) => r.error);
    const v = actV(id);
    const theirs = premoPairs(id).map((r, i) => ({ ref: `p${i}`, error: r.error, bpq: r.bpq, premo: v?.responses[i] ?? null }));
    const n = Math.min(4, Math.max(3, mine.length));
    return [...mine.slice(0, n), ...theirs].slice(0, Math.max(n, Math.min(4, mine.length + theirs.length)));
  };

  const card4F = (id: string) => {
    const ap = actOf(id);
    const errs = rehearsalErrors(id);
    const myBpqs = ap.misconceptions.map((r) => r.bpq.trim()).filter(Boolean);
    const respOf = (ref: string) => ap.rehearsal.find((r) => r.errorRef === ref)?.response ?? '';
    const setResp = (ref: string, x: string) =>
      setAct(id, (a) => ({ rehearsal: a.rehearsal.some((r) => r.errorRef === ref) ? a.rehearsal.map((r) => (r.errorRef === ref ? { ...r, response: x } : r)) : [...a.rehearsal, { errorRef: ref, response: x }] }));
    return (
      <>
        <p className={cx(s.muted, s.small)} style={{ margin: 0 }}>
          Choose how you’ll rehearse this activity. Say your moves out loud.
        </p>
        <section className={p.optionCard}>
          <span className={s.lab}>Option 1</span>
          <b>Practice with your coach</b>
        </section>
        <section className={cx(p.optionCard, s.stack)}>
          <span className={s.lab}>Option 2</span>
          <b>Responding to misconceptions</b>
          <span className={cx(s.muted, s.small)}>For each error, say and then type how you’d respond, using your back pocket questions. Then compare with Premo’s.</span>
          {myBpqs.length > 0 && (
            <details className={s.more}>
              <summary>Your back pocket questions from 4B</summary>
              <Lines xs={myBpqs} />
            </details>
          )}
          {!errs.length && beingUpdated}
          {errs.map((e, i) => {
            const k = `${id}:4F:${e.ref}`;
            return (
              <div key={e.ref} className={s.stack} style={{ gap: 6 }}>
                <p className={s.patSays} style={{ margin: 0 }}>
                  <b>{e.ref.startsWith('t') ? 'Your error' : 'Premo’s error'} {i + 1}:</b> <MathText>{e.error}</MathText>
                </p>
                <SubmitReveal
                  fields={[{ key: e.ref, label: 'Your response', value: respOf(e.ref), onChange: (x) => setResp(e.ref, x), privacy: true }]}
                  hasInput={!!respOf(e.ref).trim()}
                  revealed={st.reveals[k]}
                  onReveal={revealer(k, { [k]: respOf(e.ref) })}
                  onSave={flush}
                  afterReveal={selfCheck(k)}
                  revealTitle="Premo’s suggested response"
                  reveal={
                    e.premo ? (
                      <MathText>{e.premo}</MathText>
                    ) : e.ref.startsWith('t') ? (
                      <span className={s.small}>
                        This error is yours, so Premo has no response written for it. Check yours: does it ask a question rather than give the answer, and does it send the student back to the
                        representation?{e.bpq && <> Your back pocket question was {q(e.bpq)}</>}
                      </span>
                    ) : (
                      <span className={s.small}>
                        <b>Back pocket question:</b> <MathText>{q(e.bpq)}</MathText>
                      </span>
                    )
                  }
                />
              </div>
            );
          })}
        </section>
        <section className={p.optionCard}>
          <span className={s.lab}>Option 3</span>
          <b>Practice with your coach</b>
        </section>
      </>
    );
  };

  const CARD_VIEW: Record<ActCard, (id: string) => ReactNode> = { '4A': card4A, '4B': card4B, '4C': card4C, '4D': card4D, '4E': card4E, '4F': card4F };

  const stepActivities = () => {
    if (cursor === 'select') return stepSelect();
    const [id, card] = cursor.split(':') as [string, ActCard];
    const a = actIm(id)!;
    const sec = sectionOfActCard(card);
    const done = actOf(id).done;
    return (
      <div className={s.stack}>
        <nav className={p.cardNav} aria-label="Activities">
          <button type="button" onClick={() => goCursor('select')}>
            Choose
          </button>
          {chosen.map((x) => (
            <button key={x} type="button" aria-current={x === id} onClick={() => goCursor(`${x}:${card}`)}>
              {x}
            </button>
          ))}
        </nav>
        <nav className={p.cardNav} aria-label={`Cards for ${id}`}>
          {ACT_CARDS.map((c) => (
            <button key={c} type="button" aria-current={c === card} data-done={done.includes(c) || undefined} onClick={() => goCursor(`${id}:${c}`)}>
              {c}
            </button>
          ))}
        </nav>
        <article className={cx(s.scard, id === cruxId && s.scardCrux, secCls(sec))}>
          <div className={p.cardHead}>
            <div className={s.row}>
              <span className={s.pill}>
                {a.id} {a.title}
              </span>
              {id === cruxId && <span className={cx(s.pill, s.pillCrux)}>Crux</span>}
              <SecTag sec={sec} />
            </div>
            <h3>
              {card} {CARD_NAME[card]}
            </h3>
            <div className={s.row}>
              {notesButton(id)}
              {a.routines.map(routineChip)}
            </div>
          </div>
          {CARD_VIEW[card](id)}
          {flagBox(`${id}:${card}`)}
        </article>
      </div>
    );
  };

  // ------------------------------------------------------------- Step 5 (v1.2.0, unchanged)
  const stepSynth = () => (
    <div className={s.stackLg}>
      <section className={cx(s.card, s.stack)}>
        <span className={s.eyebrow}>Say the ideas</span>
        {plan.lessonSynthesis.ideas.map((x, i) => (
          <p key={i} style={{ fontWeight: 600 }}>
            <MathText>{q(x)}</MathText>
          </p>
        ))}
        <span className={s.small}>
          <b>Point to:</b> <MathText>{plan.lessonSynthesis.pointTo}</MathText>
        </span>
        <Check on={!!st.said['lsynth']} onClick={() => toggle('said', 'lsynth')}>
          I said the ideas out loud, pointing to the display
        </Check>
        {im.lessonSynthesis.length > 0 && (
          <details className={s.more}>
            <summary>IM’s lesson synthesis</summary>
            <IMLines lines={im.lessonSynthesis} />
          </details>
        )}
      </section>
      <section className={cx(s.card, s.stack)}>
        <span className={s.eyebrow}>{hasCool ? 'Quick check before the cool-down' : 'Quick check before class ends'}</span>
        <p className={s.prompt} style={{ fontSize: 19 }}>
          <MathText>{q(plan.lessonSynthesis.check.question)}</MathText>
        </p>
        <span className={cx(s.muted, s.small)}>Students answer in the language objective’s form. Say a strong answer yourself first.</span>
        {st.shown.lcheck ? (
          <div className={cx(s.flat, s.reveal)}>
            <MathText>{q(plan.lessonSynthesis.check.sounds)}</MathText>
          </div>
        ) : (
          <button type="button" className={cx(s.btn, s.sm)} style={{ justifySelf: 'start' }} onClick={() => toggle('shown', 'lcheck')}>
            What a strong answer sounds like
          </button>
        )}
      </section>
    </div>
  );

  // ------------------------------------------------------------- Planning record (WP7)
  const synthCard = rcard(cruxId, 'synthesis');
  const LOOK_FORS = [
    { look: 'The language objective is said, and the teacher knows what it sounds like', sounds: plan.clo.exemplar },
    { look: `Three reads launch ${cruxId}: situation, quantities, then the question`, sounds: plan.crux.threeReads[0]?.say ?? '' },
    { look: 'The language supports are in use when students start work, with the language named', sounds: plan.crux.release.successCriteria },
    { look: 'The teacher listens for students’ language, not only their answers', sounds: plan.crux.release.talkMoments[0] ?? '' },
    { look: `Students say the language objective at least once in the ${routineTitle(plan.crux.synthesis.routine)} synthesis`, sounds: synthCard?.sounds ?? plan.crux.synthesis.sounds },
  ];
  // ------------------------------------------------------------- coaching evidence
  // Rule-based indicators for the coach (no AI): signals to follow up on, never grades.
  type Ind = { ok: boolean; text: string };
  const normT = (t: string) => ` ${t.toLowerCase().replace(/[“”"‘’.,;:!?()]/g, ' ').replace(/\s+/g, ' ')} `;
  const mathWordsInd = (t: string): Ind => {
    const ws = plan.clo.precise;
    const n = normT(t);
    const used = ws.filter((w) => n.includes(normT(w).trim()));
    const missing = ws.filter((w) => !used.includes(w));
    return { ok: used.length >= Math.ceil(ws.length / 2), text: `Uses ${used.length} of ${ws.length} math words${missing.length ? ` (not: ${missing.join(', ')})` : ''}` };
  };
  /** The share of a frame's fixed words found in order, best frame of the lesson (the #12 gate's test). */
  const frameRatio = (t: string) => {
    const n = normT(t);
    return Math.max(
      0,
      ...(v13?.frames ?? []).map((f) => {
        const parts = f
          .split(/_{2,}/)
          .map((x) => normT(x).trim())
          .filter(Boolean);
        let pos = 0;
        let hits = 0;
        for (const part of parts) {
          const i = n.indexOf(part, pos);
          if (i >= 0) {
            hits++;
            pos = i + part.length;
          }
        }
        return parts.length ? hits / parts.length : 0;
      }),
    );
  };
  const frameInd = (t: string): Ind[] => (v13?.frames.length ? [frameRatio(t) >= 0.75 ? { ok: true, text: 'Uses a sentence frame' } : { ok: false, text: 'Doesn’t follow a sentence frame' }] : []);
  const indicatorsFor = (field: string, text: string): Ind[] => {
    if (!text.trim()) return [];
    if (field === 'clo')
      return [
        /\b(say|says|explain|write|justify|describe|tell|share|orally|out loud|discuss|compare|argue)\b/i.test(text)
          ? { ok: true, text: 'Names how students communicate' }
          : { ok: false, text: 'Doesn’t say how students communicate' },
        mathWordsInd(text),
      ];
    if (field === 'coolDown' || field.endsWith(':4A:ex')) return [...frameInd(text), mathWordsInd(text)];
    if (field.endsWith(':4B')) {
      const qs = text.split('\n').map((l) => l.split('→')[1]?.trim() ?? '').filter((x) => x && x !== '—');
      const asks = qs.filter((x) => x.endsWith('?')).length;
      return qs.length ? [{ ok: asks === qs.length, text: `${asks} of ${qs.length} back pocket questions are questions` }] : [];
    }
    if (field.endsWith(':4C:r1')) return [/\d/.test(text) ? { ok: false, text: 'Has numbers (Read 1 is the situation only)' } : { ok: true, text: 'No numbers, as Read 1 should be' }];
    if (field.endsWith(':4D:cfs'))
      return [
        mathWordsInd(text).text.startsWith('Uses 0') && frameRatio(text) < 0.5 && !/frame|sentence|word|vocabulary/i.test(text)
          ? { ok: false, text: 'Doesn’t name the language students should use' }
          : { ok: true, text: 'Names the language students should use' },
      ];
    if (field.endsWith(':4E:stamps')) return [mathWordsInd(text)];
    if (field.includes(':4F:')) return [text.includes('?') ? { ok: true, text: 'Asks the student a question' } : { ok: false, text: 'Doesn’t ask a question' }];
    return [];
  };

  // The record (WP7, built for the coach): an agenda first, then the evidence step by step
  // (first try, Premo's, revision, self-check, indicators), then a classroom checklist from the
  // teacher's own plan. Nothing prints for what wasn't written.
  type Evidence = { first?: string; seen?: boolean; checks?: { text: string; on: boolean }[]; ind?: Ind[] };
  type RecItem =
    | ({ kind: 'pair'; label: string; mine: string; premo?: string } & Evidence)
    | ({ kind: 'table'; label: string; cols: [string, string]; mine: [string, string][]; premo?: [string, string][] } & Evidence)
    | { kind: 'note'; label?: string; text: string; tone?: 'empty' | 'flag' | 'warn' };
  type RecSec = { title: string; sec: Section | null; items: RecItem[]; notes?: boolean };
  const withPremo = !st.shown['rec:noPremo'];
  const seenFirst = (key: string) => !!st.reveals[key] && !st.reveals[key].withInput;
  const keyLabel = (key: string) => {
    const step = STEPS.find((x) => x.key === key);
    if (step) return step.name;
    const [id, card] = key.split(':') as [string, ActCard];
    return `${id} ${CARD_NAME[card] ?? card} (${card})`;
  };
  const coolCells = () => {
    const tables = (im.coolDown.task ?? []).filter((l) => l.includes('|'));
    const header = (tables[0] ?? '').replace(/^\|\s?/, '').split(/\s*\|\s*/);
    return Object.entries(st.cells)
      .filter(([k, v]) => k.startsWith('cool:') && v.trim())
      .map(([k, v]) => {
        const [, , row, col] = k.split(':');
        return `${header[Number(col)] || 'value'} (row ${Number(row) + 1}): ${v.trim()}`;
      });
  };
  const checksOf = (key: string) => (st.reveals[key] ? SELF_CHECKS[selfCheckKind(key)].map((text, i) => ({ text, on: !!st.ticks[`sc:${key}#${i}`] })) : undefined);
  /** One answer: its first try when it changed, Premo's version, self-check (once per card) and indicators. */
  const pair = (label: string, mine: string, premo: string | null | undefined, field: string, revealKey: string, withChecks = true): RecItem[] => {
    const m = mine.trim();
    if (!m) return [];
    const first = st.firstTry[field];
    return [
      {
        kind: 'pair',
        label,
        mine: m,
        premo: premo || undefined,
        first: first && first !== m ? first : undefined,
        seen: withChecks && seenFirst(revealKey),
        checks: withChecks ? checksOf(revealKey) : undefined,
        ind: indicatorsFor(field, m),
      },
    ];
  };
  const join = (xs?: string[] | null) => (xs?.length ? xs.join(' ') : undefined);
  /** What the teacher wrote on one activity's cards, card by card; null when nothing at all. */
  const actItems = (id: string): RecItem[] | null => {
    const ap = actOf(id);
    const v = actV(id);
    const errs = rehearsalErrors(id);
    const rows = ap.misconceptions.filter((r) => r.error.trim() || r.bpq.trim()).map((r) => [r.error.trim(), r.bpq.trim()] as [string, string]);
    const k = (c: string) => `${id}:${c}`;
    const first4B = st.firstTry[k('4B')];
    const cards: { card: ActCard; items: RecItem[] }[] = [
      {
        card: '4A',
        items: [
          ...pair('My exemplar', ap.exemplar, v?.exemplar?.strongSentence ?? join(v?.exemplar?.imResponse), `${k('4A')}:ex`, k('4A')),
          ...pair('Strategies I anticipate', ap.strategies, join(v?.strategies), `${k('4A')}:strat`, k('4A'), false),
        ],
      },
      {
        card: '4B',
        items: rows.length
          ? [
              {
                kind: 'table',
                label: 'Errors and back pocket questions',
                cols: ['Anticipated error/misconception', 'Back pocket question'],
                mine: rows,
                premo: premoPairs(id).map((r) => [r.error, r.bpq]),
                first: first4B && first4B !== rowsText(ap.misconceptions) ? first4B : undefined,
                seen: seenFirst(k('4B')),
                checks: checksOf(k('4B')),
                ind: indicatorsFor(k('4B'), rowsText(ap.misconceptions)),
              },
            ]
          : [],
      },
      {
        card: '4C',
        items: [
          ...READS.flatMap((r, i) => pair(`Read ${i + 1}: ${r.ask}`, ap.reads[r.key], v?.reads?.[r.key], `${k('4C')}:${r.key}`, `${k('4C')}:${r.key}`)),
          ...(ap.launchScript.trim() ? [{ kind: 'note' as const, label: 'My 3 Reads script', text: ap.launchScript.trim() }] : []),
        ],
      },
      {
        card: '4D',
        items: [
          ...pair('Directions and criteria for success', ap.monitor.directionsCfs, v?.monitor?.directionsCfs, `${k('4D')}:cfs`, k('4D')),
          ...pair('How students work', ap.monitor.grouping, v?.monitor?.grouping, `${k('4D')}:grp`, k('4D'), false),
          ...pair('Strategies to monitor for', ap.monitor.strategies, v?.monitor?.strategies, `${k('4D')}:mon`, k('4D'), false),
          ...(ap.monitorScript.trim() ? [{ kind: 'note' as const, label: 'My send-to-work script', text: ap.monitorScript.trim() }] : []),
        ],
      },
      {
        card: '4E',
        items: [
          ...pair('Prompts and connecting questions', ap.synthesis.prompts, join(v?.synthesis?.prompts), `${k('4E')}:prompts`, k('4E')),
          ...pair('Stamp(s)', ap.synthesis.stamps, join(v?.synthesis?.stamps), `${k('4E')}:stamps`, k('4E'), false),
        ],
      },
      {
        card: '4F',
        items: ap.rehearsal.flatMap((r) => {
          const e = errs.find((x) => x.ref === r.errorRef);
          const rk = `${k('4F')}:${r.errorRef}`;
          return pair(`Responding to: ${e?.error ?? 'an error since removed'}`, r.response, e?.premo, rk, rk);
        }),
      },
    ];
    if (!cards.some((c) => c.items.length) && !ACT_CARDS.some((c) => st.coachFlags[k(c)]?.on)) return null;
    return cards.flatMap((c) => {
      const f = st.coachFlags[k(c.card)];
      return [
        { kind: 'note' as const, label: `${CARD_NAME[c.card]} (${c.card})`, text: c.items.length ? '' : 'Not started', tone: c.items.length ? undefined : ('empty' as const) },
        ...(f?.on ? [{ kind: 'note' as const, label: '⚑ Flagged for coach', text: f.note.trim() || '(no question written)', tone: 'flag' as const }] : []),
        ...c.items,
      ];
    });
  };
  const recordSections = (): RecSec[] => {
    const out: RecSec[] = [];
    const frames = v13?.frames ?? [];
    const bandLines = BANDS.filter((b) => !levels.length || levels.some((l) => bandForLevel(l) === b))
      .map((b) => {
        const x = plan.crux.release.byBand[b];
        const sup = x.supports ?? [x.frame];
        if (sup.every((f) => frames.includes(f)) && !x.bank?.length) return null;
        return { kind: 'note' as const, label: `Supports, ${BAND_LEVELS[b]}`, text: [...sup, ...(x.bank?.length ? [`Word bank: ${x.bank.join(' · ')}`] : [])].join(' · ') };
      })
      .filter(Boolean) as RecItem[];
    const stepFlag = (key: string): RecItem[] => (st.coachFlags[key]?.on ? [{ kind: 'note', label: '⚑ Flagged for coach', text: st.coachFlags[key].note.trim() || '(no question written)', tone: 'flag' }] : []);
    out.push({
      title: 'Content Language Objective(s)',
      sec: 'language',
      items: [
        ...stepFlag('clo'),
        ...(st.clo.teacherDraft.trim()
          ? pair('My CLO', st.clo.teacherDraft, `Content: ${v13?.clo.content ?? plan.clo.board.content} Language: ${v13?.clo.language ?? plan.clo.board.language}`, 'clo', 'clo')
          : [{ kind: 'note' as const, label: 'My CLO', text: 'Not written', tone: 'empty' as const }]),
        ...(st.legacy?.cruxSentence?.trim() ? [{ kind: 'note' as const, label: 'Saved in v1.2.0, my strong sentence at the crux', text: st.legacy.cruxSentence.trim() }] : []),
        ...(withPremo
          ? [
              { kind: 'note' as const, label: 'Language Demands', text: `${(plan.clo.functions ?? [plan.clo.function]).join(' + ')} · math words: ${plan.clo.precise.join(', ')}${plan.clo.mortar?.length ? ` · connecting words: ${plan.clo.mortar.join(', ')}` : ''}` },
              ...(frames.length ? [{ kind: 'note' as const, label: 'Sentence frames, WIDA 3–4', text: frames.join(' · ') }] : []),
              ...bandLines,
            ]
          : []),
      ],
    });
    const cool = [
      ...stepFlag('coolDown'),
      ...coolCells().map((t) => ({ kind: 'note' as const, label: 'My table', text: t })),
      ...pair('My exemplar response', st.coolDown.exemplar, v13?.coolDown.exemplar?.strongSentence ?? join(v13?.coolDown.exemplar?.imResponse), 'coolDown', 'coolDown'),
    ];
    out.push({ title: 'Cool-down', sec: 'coolDown', items: cool.some((i) => i.kind !== 'note' || i.label === 'My table') ? cool : [...cool, { kind: 'note', text: 'Not started', tone: 'empty' }] });
    const untouched: string[] = [];
    for (const id of chosen) {
      const a = actIm(id)!;
      const items = actItems(id);
      const name = `${a.id} ${a.title}${id === cruxId ? ' (crux)' : ''}`;
      if (!items) untouched.push(name);
      else out.push({ title: `Activity ${name}`, sec: null, items, notes: true });
    }
    if (untouched.length) out.push({ title: 'Also chosen', sec: null, items: [{ kind: 'note', text: `${untouched.join('; ')}: not started`, tone: 'empty' }] });
    const legacyScripts = Object.entries(st.legacy?.scripts ?? {}).filter(([, v]) => v.trim());
    if (legacyScripts.length)
      out.push({ title: 'Scripts saved in v1.2.0', sec: null, items: legacyScripts.map(([key, v]) => ({ kind: 'note', label: plan.rehearsal?.find((c) => c.id === key)?.name ?? key, text: v.trim() })) });
    if (st.coachFlags.endGoal?.on || st.coachFlags.lessonSynthesis?.on)
      out.push({ title: 'Other flags', sec: null, items: (['endGoal', 'lessonSynthesis'] as const).flatMap((key) => (st.coachFlags[key]?.on ? [{ kind: 'note' as const, label: `⚑ ${keyLabel(key)}`, text: st.coachFlags[key].note.trim() || '(no question written)', tone: 'flag' as const }] : [])) });
    return out;
  };
  /** Page one: what the coach should take up first. Built from the evidence, never from Premo's content. */
  const agendaItems = (secs: RecSec[]): RecItem[] => {
    const out: RecItem[] = [];
    for (const [key, f] of Object.entries(st.coachFlags)) if (f.on) out.push({ kind: 'note', label: `⚑ ${keyLabel(key)}`, text: f.note.trim() || '(no question written)', tone: 'flag' });
    const seen = Object.entries(st.reveals)
      .filter(([, r]) => !r.withInput)
      .map(([key]) => (key.includes(':4C:') ? `${key.split(':')[0]} Launch, Read ${key.slice(-1)}` : key.includes(':4F:') ? `${key.split(':')[0]} Rehearsal` : keyLabel(key)));
    if (seen.length) out.push({ kind: 'note', label: 'Opened Premo’s version before writing', text: seen.join('; '), tone: 'warn' });
    for (const x of secs)
      for (const i of x.items)
        if (i.kind !== 'note') {
          const where = x.title.startsWith('Activity ') ? `${x.title.replace(/^Activity /, '').split(' ')[0]} · ${i.label}` : `${x.title} · ${i.label}`;
          for (const n of i.ind ?? []) if (!n.ok) out.push({ kind: 'note', label: where, text: n.text, tone: 'warn' });
          const notYet = (i.checks ?? []).filter((c) => !c.on);
          if (notYet.length && i.checks!.some((c) => c.on)) out.push({ kind: 'note', label: where, text: `Didn’t tick: ${notYet.map((c) => c.text).join('; ')}`, tone: 'warn' });
          if (i.checks && !i.checks.some((c) => c.on)) out.push({ kind: 'note', label: where, text: 'Self-check not done', tone: 'warn' });
        }
    const skipped = chosen.flatMap((id) => ACT_CARDS.filter((c) => !actOf(id).done.includes(c)).map((c) => `${id} ${c}`));
    if (skipped.length) out.push({ kind: 'note', label: 'Cards not marked done', text: skipped.join(', '), tone: 'empty' });
    if (!st.clo.teacherDraft.trim()) out.push({ kind: 'note', label: 'Not written', text: 'Content Language Objective(s)', tone: 'empty' });
    if (!st.coolDown.exemplar.trim() && hasCool) out.push({ kind: 'note', label: 'Not written', text: 'Cool-down exemplar', tone: 'empty' });
    return out.length ? out : [{ kind: 'note', text: 'Nothing flagged. Every reveal followed the teacher’s own attempt.' }];
  };
  /** What the coach watches for in class, from the teacher's own plan; Premo's only where the teacher wrote nothing. */
  const checklist = (): RecItem[] => {
    const mineOr = (label: string, mine: string, premo?: string | null): RecItem[] =>
      mine.trim() ? [{ kind: 'note', label, text: mine.trim() }] : premo ? [{ kind: 'note', label, text: `${premo} (Premo’s)`, tone: 'empty' }] : [];
    const out: RecItem[] = [...mineOr('Says the CLO', st.clo.teacherDraft, `${v13?.clo.content ?? plan.clo.board.content} ${v13?.clo.language ?? plan.clo.board.language}`)];
    for (const id of chosen) {
      const a = actIm(id)!;
      const ap = actOf(id);
      const v = actV(id);
      const rows = ap.misconceptions.filter((r) => r.error.trim());
      out.push({ kind: 'note', label: `${a.id} ${a.title}${id === cruxId ? ' (crux)' : ''}`, text: '' });
      out.push(
        ...READS.flatMap((r, i) => mineOr(`Launch, Read ${i + 1}`, ap.reads[r.key])),
        ...mineOr('Criteria for success', ap.monitor.directionsCfs, v?.monitor?.directionsCfs),
        ...mineOr('Grouping', ap.monitor.grouping, v?.monitor?.grouping),
        ...mineOr('Monitors for', ap.monitor.strategies, v?.monitor?.strategies),
        ...(rows.length
          ? rows.map((r) => ({ kind: 'note' as const, label: 'Watch for', text: `${r.error.trim()}${r.bpq.trim() ? ` → asks ${q(r.bpq.trim())}` : ''}` }))
          : premoPairs(id).slice(0, 2).map((r) => ({ kind: 'note' as const, label: 'Watch for', text: `${r.error} → asks ${q(r.bpq)} (Premo’s)`, tone: 'empty' as const }))),
        ...mineOr('Stamp', ap.synthesis.stamps, join(v?.synthesis?.stamps)),
      );
    }
    out.push({ kind: 'note', label: 'Every lesson', text: '' }, ...LOOK_FORS.map((x) => ({ kind: 'note' as const, text: x.look })));
    return out;
  };
  const recordSummary = () => {
    const cardsDone = chosen.reduce((n, id) => n + actOf(id).done.length, 0);
    return [
      `${today()} · Grade 6 · Unit 3 · ${levelsLine(levels)} · ${VERSION_FULL}`,
      `Activities planned: ${chosen.map((id) => `${id}${id === cruxId ? ' (crux)' : ''}`).join(', ') || 'none'} · Cards done: ${cardsDone} of ${chosen.length * ACT_CARDS.length}`,
    ];
  };
  const allSections = (): RecSec[] => {
    const secs = recordSections();
    return [
      { title: 'Coaching agenda', sec: null, items: agendaItems(secs), notes: true },
      ...secs,
      { title: 'Classroom checklist', sec: null, items: checklist() },
      ...(withPremo
        ? [
            {
              title: 'Lesson synthesis',
              sec: 'lessonSynthesis' as Section,
              items: [...plan.lessonSynthesis.ideas.map((t) => ({ kind: 'note' as const, text: t })), { kind: 'note' as const, label: 'Quick check', text: q(plan.lessonSynthesis.check.question) }],
            },
            ...(plan.beforeClass.length ? [{ title: 'Before class tomorrow', sec: null, items: plan.beforeClass.map((t) => ({ kind: 'note' as const, text: t })) }] : []),
          ]
        : []),
    ];
  };
  const evidenceText = (i: Evidence) => [
    ...(i.checks ? [`  Self-check: ${i.checks.map((c) => `${c.on ? '✓' : '✗'} ${c.text}`).join(' · ')}`] : []),
    ...(i.ind?.length ? [`  Indicators: ${i.ind.map((n) => `${n.ok ? '✓' : '⚠'} ${n.text}`).join(' · ')}`] : []),
  ];
  const record = () => {
    const lines = [`Lesson ${im.code} ${im.title}: planning record`, ...recordSummary(), '* = Premo’s version was opened before the teacher wrote theirs'];
    for (const x of allSections()) {
      lines.push('', `## ${x.title}`);
      for (const i of x.items) {
        if (i.kind === 'note') lines.push(i.label ? (i.text ? `${i.label}: ${i.text}` : `\n### ${i.label}`) : `- ${i.text}`);
        else if (i.kind === 'pair') {
          lines.push(`${i.label}${i.seen ? ' *' : ''}`);
          if (i.first) lines.push(`  First try: ${i.first}`, `  Revised: ${i.mine}`);
          else lines.push(`  Mine: ${i.mine}`);
          if (withPremo && i.premo) lines.push(`  Premo’s: ${i.premo}`);
          lines.push(...evidenceText(i));
        } else {
          lines.push(`${i.label}${i.seen ? ' *' : ''}`, `| ${i.cols[0]} | ${i.cols[1]} |`, '| --- | --- |', ...i.mine.map((r) => `| ${r[0] || '—'} | ${r[1] || '—'} |`));
          if (i.first) lines.push('First try:', ...i.first.split('\n').map((l) => `  ${l}`));
          if (withPremo && i.premo?.length) lines.push('Premo’s:', `| ${i.cols[0]} | ${i.cols[1]} |`, '| --- | --- |', ...i.premo.map((r) => `| ${r[0]} | ${r[1]} |`));
          lines.push(...evidenceText(i));
        }
      }
      if (x.notes) lines.push('', 'Coach notes:', '', '');
    }
    return plain(lines.join('\n'));
  };
  /** The record as a page: printed on paper, and shown on screen under Preview. */
  const recordBody = (screen: boolean) => {
    const table = (cols: [string, string], rows: [string, string][], premo?: boolean) => (
      <table className={cx(p.prTable, premo && p.prPremo)}>
        <thead>
          <tr>
            <th>{cols[0]}</th>
            <th>{cols[1]}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j}>
              <td>
                <MathText>{r[0] || '—'}</MathText>
              </td>
              <td>
                <MathText>{r[1] || '—'}</MathText>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
    const evidence = (i: Evidence) => (
      <>
        {i.checks && (
          <p className={p.prSmall}>
            <b>Self-check: </b>
            {i.checks.map((c, j) => (
              <span key={j} className={c.on ? undefined : p.prWarn}>
                {j > 0 && ' · '}
                {c.on ? '✓' : '✗'} {c.text}
              </span>
            ))}
          </p>
        )}
        {i.ind && i.ind.length > 0 && (
          <p className={p.prSmall}>
            <b>Indicators: </b>
            {i.ind.map((n, j) => (
              <span key={j} className={n.ok ? undefined : p.prWarn}>
                {j > 0 && ' · '}
                {n.ok ? '✓' : '⚠'} {n.text}
              </span>
            ))}
          </p>
        )}
      </>
    );
    const label = (i: { label: string; seen?: boolean }) => (
      <p className={p.prLabel}>
        {i.label}
        {i.seen && <span className={p.prSeen}> *</span>}
      </p>
    );
    return (
      <section className={screen ? p.recordScreen : p.printRecord} aria-hidden={screen ? undefined : 'true'}>
        <h1>
          Lesson {im.code} {im.title}: planning record
        </h1>
        {recordSummary().map((l, i) => (
          <p key={i} className={p.prMeta}>
            {l}
          </p>
        ))}
        <p className={p.prMeta}>
          <span className={p.prSeen}>*</span> Premo’s version was opened before the teacher wrote theirs
        </p>
        {allSections().map((x) => (
          <div key={x.title} className={cx(p.prBlock, x.sec && p.secCard, x.sec && p[`sec_${x.sec}`], x.title === 'Coaching agenda' && p.prAgenda)}>
            <h2 className={x.sec ? cx(p.secLab, p[`sec_${x.sec}`]) : undefined}>{x.title}</h2>
            {x.items.map((i, j) =>
              i.kind === 'note' ? (
                i.label && !i.text ? (
                  <h3 key={j} className={p.prCard}>
                    {i.label}
                  </h3>
                ) : (
                  <p key={j} className={i.tone === 'empty' ? p.prEmpty : i.tone === 'flag' ? p.prFlag : i.tone === 'warn' ? p.prWarnLine : undefined}>
                    {i.label && <b>{i.label}: </b>}
                    <MathText>{i.text}</MathText>
                  </p>
                )
              ) : i.kind === 'pair' ? (
                <div key={j} className={p.prPair}>
                  {label(i)}
                  {i.first ? (
                    <>
                      <p>
                        <b>First try: </b>
                        <MathText>{i.first}</MathText>
                      </p>
                      <p>
                        <b>Revised: </b>
                        <MathText>{i.mine}</MathText>
                      </p>
                    </>
                  ) : (
                    <p>
                      <b>Mine: </b>
                      <MathText>{i.mine}</MathText>
                    </p>
                  )}
                  {withPremo && i.premo && (
                    <p className={p.prPremo}>
                      <b>Premo’s: </b>
                      <MathText>{i.premo}</MathText>
                    </p>
                  )}
                  {evidence(i)}
                </div>
              ) : (
                <div key={j} className={p.prPair}>
                  {label(i)}
                  {table(i.cols, i.mine)}
                  {i.first && (
                    <p className={p.prSmall}>
                      <b>First try: </b>
                      {i.first.split('\n').join('; ')}
                    </p>
                  )}
                  {withPremo && i.premo && i.premo.length > 0 && (
                    <>
                      <p className={cx(p.prLabel, p.prPremo)}>Premo’s</p>
                      {table(i.cols, i.premo, true)}
                    </>
                  )}
                  {evidence(i)}
                </div>
              ),
            )}
            {x.notes && !screen && <div className={p.prNotes}>Coach notes</div>}
          </div>
        ))}
      </section>
    );
  };
  const printRecord = () => recordBody(false);

  const stepRecord = () => (
    <div className={s.stackLg}>
      <section className={cx(s.card, s.stack)}>
        <h3>Your planning record</h3>
        <p className={cx(s.muted, s.small)}>Everything you wrote, in order, with Premo’s version beside it. For your planning folder and your coach.</p>
        <div className={s.duo}>
          <button
            type="button"
            className={cx(s.btn, s.pri)}
            onClick={() => {
              flush();
              const text = record();
              if (navigator.share) navigator.share({ title: `Lesson ${im.code} planning record`, text }).catch(() => undefined);
              else navigator.clipboard?.writeText(text).then(() => setToast('Copied'), () => setToast('Couldn’t copy'));
            }}
          >
            Share
          </button>
          <button
            type="button"
            className={s.btn}
            onClick={() => navigator.clipboard?.writeText(record()).then(() => setToast('Copied'), () => setToast('Couldn’t copy'))}
          >
            Copy
          </button>
          <button
            type="button"
            className={s.btn}
            onClick={() => {
              document.documentElement.dataset.print = 'record';
              window.addEventListener('afterprint', () => delete document.documentElement.dataset.print, { once: true });
              window.print();
            }}
          >
            Print
          </button>
          <button
            type="button"
            className={s.btn}
            onClick={() => {
              const url = URL.createObjectURL(new Blob([record()], { type: 'text/plain' }));
              const el = document.createElement('a');
              el.href = url;
              el.download = `plan-${im.code}-${new Date().toISOString().slice(0, 10)}.txt`;
              document.body.appendChild(el);
              el.click();
              el.remove();
              setTimeout(() => URL.revokeObjectURL(url), 10000);
            }}
          >
            Download
          </button>
        </div>
        <Check on={withPremo} onClick={() => toggle('shown', 'rec:noPremo')}>
          Include Premo’s versions
        </Check>
        <details className={s.acc}>
          <summary>
            <b>Preview</b>
          </summary>
          <div className={s.accIn}>{recordBody(true)}</div>
        </details>
      </section>
      <section className={s.stack}>
        <h3>The language objective to post</h3>
        <p className={s.small}>
          <b>The level labels are for you, not your students.</b> Leave them off when you post the board, so no one is marked by level in front of the class.
        </p>
        <div className={p.poster}>
          <span className={s.eyebrow}>Lesson {im.code} · Content Language Objective(s)</span>
          <p className={p.posterBig}>
            <b>Content:</b> <BoardLine text={plan.clo.board.content} />
          </p>
          <p className={p.posterBig}>
            <b>Language:</b> <BoardLine text={plan.clo.board.language} />
          </p>
          {(levels.length ? BANDS.filter((b) => levels.some((l) => bandForLevel(l) === b)) : BANDS).map((b) => (
            <div key={b} className={s.stack} style={{ gap: 4 }}>
              <span className={s.lab}>Language supports · {BAND_LEVELS[b]}</span>
              <SupportList x={plan.crux.release.byBand[b]} big={p.posterFrame} />
            </div>
          ))}
          <span className={s.lab}>It sounds like</span>
          <p className={p.posterFrame}>
            <MathText>{q(plan.clo.posted.sentence)}</MathText>
          </p>
        </div>
        <button
          type="button"
          className={cx(s.btn, s.sm)}
          onClick={() => {
            delete document.documentElement.dataset.print;
            window.print();
          }}
        >
          Print it
        </button>
      </section>
      <section className={cx(s.card, s.stack)}>
        <h3>What your coach will look for</h3>
        <p className={cx(s.muted, s.small)}>Built from your own plan. Where you haven’t written something yet, Premo’s version stands in.</p>
        {checklist().map((i, j) =>
          i.kind !== 'note' ? null : i.label && !i.text ? (
            <b key={j} style={{ marginTop: 6 }}>
              {i.label}
            </b>
          ) : (
            <p key={j} className={cx(s.small, i.tone === 'empty' && s.muted)} style={{ margin: 0 }}>
              {i.label && <b>{i.label}: </b>}
              <MathText>{i.text}</MathText>
            </p>
          ),
        )}
      </section>
      {plan.beforeClass.length > 0 && (
        <section className={cx(s.card, s.stack)}>
          <h3>Before class tomorrow</h3>
          <div className={s.checks}>
            {plan.beforeClass.map((t, i) => (
              <Check key={i} on={!!st.ticks[`bc#${i}`]} onClick={() => toggle('ticks', `bc#${i}`)}>
                <MathText>{t}</MathText>
              </Check>
            ))}
          </div>
        </section>
      )}
    </div>
  );

  // ------------------------------------------------------------- navigation
  const nextStep = () => {
    const cur = STEPS[stepIdx].key;
    const nx = STEPS[Math.min(stepIdx + 1, STEPS.length - 1)].key;
    update((x) => ({ completion: complete(x, cur), step: nx }));
    window.scrollTo(0, 0);
  };
  const cardDoneNext = () => {
    const [id, card] = cursor.split(':') as [string, ActCard];
    const nx = seq[curIdx + 1];
    update((x) => {
      const a = x.act[id] ?? freshAct();
      const act = { ...x.act, [id]: { ...a, done: a.done.includes(card) ? a.done : [...a.done, card] } };
      const allDone = chosen.every((y) => (act[y]?.done ?? []).includes(card));
      let completion = allDone ? complete(x, `act.${card}`) : x.completion;
      if (!nx) completion = complete({ ...x, completion }, 'activities');
      return { act, completion, ...(nx ? { actCursor: nx } : { step: 'lessonSynthesis' as StepKey }) };
    });
    window.scrollTo(0, 0);
  };
  const action = (): ReactNode => {
    const k = STEPS[stepIdx].key;
    const btn = (label: string, on: () => void, disabled = false) => (
      <button type="button" className={cx(s.btn, s.pri)} disabled={disabled} onClick={on}>
        {label}
      </button>
    );
    if (k === 'record') return btn('In-class card', () => update({ view: 'incl' }));
    if (k === 'activities') {
      if (cursor === 'select') return btn(chosen.length ? `Start ${chosen[0]}: 4A ${CARD_NAME['4A']}` : 'Choose an activity', () => goCursor(seq[1]), !chosen.length);
      const nx = seq[curIdx + 1];
      if (!nx) return btn(`Done · Next: Step 5 “${STEPS[4].name}”`, cardDoneNext);
      const [nid, ncard] = nx.split(':') as [string, ActCard];
      return btn(`Done · Next: ${nid !== cursor.split(':')[0] ? `${nid} ` : ''}${ncard} ${CARD_NAME[ncard]}`, cardDoneNext);
    }
    return btn(`Next: Step ${stepIdx + 2} “${STEPS[stepIdx + 1].name}”`, nextStep);
  };
  const STEP_VIEWS: Record<StepKey, () => ReactNode> = {
    endGoal: stepGoal,
    clo: stepClo,
    coolDown: stepCool,
    activities: stepActivities,
    lessonSynthesis: stepSynth,
    record: stepRecord,
  };

  // ------------------------------------------------------------- views
  const home = (
    <>
      <div className={cx(s.bar, p.barFull)}>
        <Link href="/plan" className={s.iconbtn} aria-label="Back to all lessons">
          {Icon.back}
        </Link>
        <div className={cx(s.ttl, p.ttlOneLine)}>
          <b>Grade 6 · Unit 3</b>
        </div>
        <span />
      </div>
      <main className={cx(s.main, s.stackLg)}>
        <section className={s.hero}>
          <div className={s.eyebrow}>Tonight · Lesson {im.code}</div>
          <h1>{im.title}</h1>
          <div className={s.meta}>
            <span>About {total} min</span>
            <span>{STEPS.length} steps</span>
          </div>
          <span className={p.widaNote}>Select WIDA levels for your class.</span>
          <button type="button" className={p.widaTrigger} onClick={() => setSheet('wida')}>
            <span className={p.widaLabel}>WIDA</span>
            <span className={p.widaValue}>{levels.length ? levels.join(' · ') : 'Select levels'}</span>
          </button>
          <div className={p.ministeps}>
            {STEPS.map((x, i) => {
              const isCurrent = !!(st.started && x.key === st.step);
              const isDone = !!(st.started && st.completion.includes(x.key) && !isCurrent);
              return (
                <button
                  key={x.key}
                  type="button"
                  className={cx(p.ministep, isCurrent && p.current, isDone && p.done)}
                  onClick={() => {
                    if (!st.started) update({ started: Date.now() });
                    go(x.key);
                  }}
                >
                  <span className={p.num}>{i + 1}</span>
                  <span className={p.label}>{x.name}</span>
                  <span className={p.status}>{isDone ? '✓' : isCurrent ? '●' : `${minutes(x.key, x.min)} min`}</span>
                </button>
              );
            })}
          </div>
          <div className={p.btnSplit}>
            <button
              type="button"
              className={cx(s.btn, s.pri, p.btnSplitMain)}
              disabled={!st.started && levels.length === 0}
              onClick={() => {
                if (!st.started) update({ started: Date.now() });
                go(st.started ? st.step : 'endGoal');
              }}
            >
              {Icon.play}
              {st.started ? `Resume: ${STEPS[stepIdx].name}` : 'Start planning'}
            </button>
            <button type="button" className={p.resetIcon} aria-label="Start over" title="Start over" onClick={() => setConfirmReset(true)}>
              {Icon.reset}
            </button>
          </div>
        </section>
        <footer className={s.foot}>
          <ImCredit />
        </footer>
      </main>
    </>
  );

  const stepView = () => {
    const x = STEPS[stepIdx];
    const inCards = x.key === 'activities' && curIdx > 0;
    const back = () => {
      if (inCards) goCursor(seq[curIdx - 1]);
      else if (stepIdx === 0) update({ view: 'home' });
      else go(STEPS[stepIdx - 1].key);
    };
    return (
      <>
        <div className={s.bar}>
          <button type="button" className={s.backBtn} onClick={back}>
            {Icon.back} {inCards ? 'Back' : stepIdx === 0 ? 'Back to overview' : `Back to step ${stepIdx}`}
          </button>
          <span />
          <button type="button" className={s.iconbtn} aria-label="Home" onClick={() => update({ view: 'home' })}>
            {Icon.home}
          </button>
        </div>
        <main className={s.main}>
          <header className={s.stephead}>
            <span className={s.eyebrow}>
              Step {stepIdx + 1} · About {minutes(x.key, x.min)} min
            </span>
            <SecTag sec={sectionOfStep(x.key)} />
            <h2>{x.name}</h2>
          </header>
          {STEP_VIEWS[x.key]()}
          {x.key !== 'activities' && x.key !== 'record' && <div style={{ marginTop: 16 }}>{flagBox(x.key)}</div>}
        </main>
        <div className={s.act}>{action()}</div>
      </>
    );
  };

  const cruxPairs = premoPairs(cruxId);
  const inClass = (
    <>
      <div className={cx(s.bar, s.barBack)}>
        <button type="button" className={s.iconbtn} aria-label="Back" onClick={() => update({ view: 'step' })}>
          {Icon.back}
        </button>
        <div className={s.ttl}>
          <b>In class · {im.code}</b>
          <span>Glance card for the crux</span>
        </div>
      </div>
      <main className={cx(s.main, s.incl)}>
        <section className={s.now}>
          <span className={s.eyebrow}>
            {crux.id} {crux.title} · Crux
          </span>
          <span className={s.eyebrow}>Content Language Objective(s)</span>
          <p className={s.nowSay} style={{ fontSize: 19 }}>
            <BoardLine text={plan.clo.board.content} />
            <br />
            <BoardLine text={plan.clo.board.language} />
          </p>
        </section>
        <div className={s.mv}>
          <span className={cx(s.lab, p.secLab, p.sec_launch)}>Launch the task with three reads</span>
          {plan.crux.threeReads.map((r, i) => (
            <span key={i} className={s.mvDo}>
              {i + 1}. <MathText>{q(r.say)}</MathText>
            </span>
          ))}
        </div>
        <div className={s.mv}>
          <span className={cx(s.lab, p.secLab, p.sec_work)}>Monitor during work time</span>
          <span className={s.mvDo}>
            <MathText>{q(plan.crux.release.say)}</MathText>
          </span>
          <span className={s.mvIf}>
            <MathText>{actOf(cruxId).monitor.directionsCfs.trim() || plan.crux.release.successCriteria}</MathText>
          </span>
        </div>
        {supportsByLevel()}
        <div className={s.mv}>
          <span className={cx(s.lab, p.secLab, p.sec_activitySynthesis)}>Activity synthesis · {routineTitle(plan.crux.synthesis.routine)}</span>
          <span className={s.mvDo}>
            <MathText>{q(plan.crux.synthesis.prompt)}</MathText>
          </span>
          {(actV(cruxId)?.synthesis?.stamps ?? []).map((x, i) => (
            <span key={i} className={s.mvIf}>
              Stamp: <MathText>{x}</MathText>
            </span>
          ))}
        </div>
        {cruxPairs.length > 0 && (
          <div className={s.mv}>
            <span className={s.lab}>Anticipated errors/misconceptions · Back pocket questions</span>
            {cruxPairs.map((x, i) => (
              <span key={i} className={s.mvIf}>
                If: <MathText>{x.error}</MathText> Ask: <MathText>{q(x.bpq)}</MathText>
              </span>
            ))}
          </div>
        )}
      </main>
    </>
  );

  const sheetAct = sheet?.startsWith('act:') ? actIm(sheet.slice(4)) : undefined;
  const sheetRoutine = sheet?.startsWith('rt:') ? findRoutine(sheet.slice(3)) : null;
  const sheetIm = sheet?.startsWith('im:') ? (() => {
    const [, part, id] = sheet.split(':') as [string, ImPart, string];
    const a = actIm(id);
    return a ? { part, a, lines: part === 'overview' ? a.narrative : part === 'launch' ? a.launch : a.synthesis } : null;
  })() : null;

  return (
    <ImagesCtx.Provider value={lesson.images ?? {}}>
      <div className={cx(s.app, p.root)}>
        {printRecord()}
        {st.view === 'home' && home}
        {st.view === 'step' && stepView()}
        {st.view === 'incl' && inClass}
        {sheetAct && (
          <Sheet onClose={() => setSheet(null)}>
            <SheetTop eyebrow={`Activity ${sheetAct.id} · ${sheetAct.minutes} min`} onClose={() => setSheet(null)} />
            <U3ActivityNotes a={sheetAct} heading={sheetAct.title} />
          </Sheet>
        )}
        {sheetIm && (
          <Sheet onClose={() => setSheet(null)}>
            <SheetTop eyebrow={`${IM_TEXT[sheetIm.part]} · ${sheetIm.a.id} ${sheetIm.a.title}`} onClose={() => setSheet(null)} />
            <div className={cx(s.stack, p.sheetBody)}>
              {sheetIm.lines.length ? <IMLines lines={sheetIm.lines} /> : <p className={s.muted}>IM has no text here for this activity.</p>}
              <ImCredit />
            </div>
          </Sheet>
        )}
        {sheetRoutine && (
          <Sheet onClose={() => setSheet(null)}>
            <SheetTop eyebrow="IM routine" onClose={() => setSheet(null)} />
            <U3RoutineNotes r={sheetRoutine} />
          </Sheet>
        )}
        {sheet === 'wida' && (
          <Sheet onClose={() => setSheet(null)}>
            <SheetTop eyebrow="Your class’s WIDA levels" onClose={() => setSheet(null)} />
            <p className={cx(s.muted, s.small, p.sheetBody)}>
              Select WIDA levels for your class. Supports are written for Levels 1–2, 3–4 and 5–6. Within each pair, the higher level gets less help and a stretch.
            </p>
            <div className={s.chips}>
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  className={s.chip}
                  aria-pressed={levels.includes(l)}
                  onClick={() => update((x) => ({ levels: (x.levels.includes(l) ? x.levels.filter((y) => y !== l) : [...x.levels, l]).sort() }))}
                >
                  {levelChip(l)}
                </button>
              ))}
            </div>
            <button type="button" className={s.btn} onClick={() => setSheet(null)}>
              Done
            </button>
          </Sheet>
        )}
        {confirmReset && (
          <Sheet onClose={() => setConfirmReset(false)}>
            <SheetTop eyebrow="Start over" onClose={() => setConfirmReset(false)} />
            <p className={p.confirmMsg}>This clears your answers and progress for this lesson. You can’t undo this.</p>
            <div className={p.confirmBtns}>
              <button type="button" className={cx(s.btn, p.confirmCancel)} onClick={() => setConfirmReset(false)}>
                Keep working
              </button>
              <button
                type="button"
                className={cx(s.btn, p.confirmDestructive)}
                onClick={() => {
                  // Saving a fresh plan (not removing it) keeps a v1.2.0 save from loading again.
                  setSt(freshPlan(cruxId));
                  setConfirmReset(false);
                }}
              >
                Yes, start over
              </button>
            </div>
          </Sheet>
        )}
        {toast && (
          <div className={s.toast} role="status">
            {toast}
          </div>
        )}
      </div>
    </ImagesCtx.Provider>
  );
}
