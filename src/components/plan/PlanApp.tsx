'use client';

/**
 * The planning view (/plan/<code>): DSST's lesson planning protocol on a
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
import { unitCodeOf } from '@/lib/u3/codes';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import type { U3Lesson } from '@/lib/u3/types';
import type { PlanLesson, RehearsalCard } from '@/lib/u3/planTypes';
import type { V13Activity, V13Exemplar, V13Lesson } from '@/lib/u3/v13Types';
import type { WidaLevel } from '@/lib/eld/types';
import { bandForLevel } from '@/lib/eld/types';
import { HOME_FALLBACK, HOME_FIRST, TIER_WORDS, tierOf } from '@/lib/prep/levelTiers';
import { findRoutine, routineTitle } from '@/lib/u3/routines';

import { ImagesCtx, IMLines, MathText, type TableFill } from '@/components/u3/MathText';
import { SECTIONS, sectionOfActCard, sectionOfSlot, sectionOfStep, type Section } from '@/lib/sections';
import U3ActivityNotes, { U3RoutineNotes } from '@/components/u3/U3ActivityNotes';
import { ImCredit } from '@/components/u3/U3Notice';

import { VERSION_FULL } from '@/lib/version';
import { canStore, planStore } from '@/lib/persistence/planStore';
import { ACT_CARDS, freshAct, freshPlan, type ActCard, type ActPlan, type CompletionKey, type PlanState, type StepKey } from '@/types/plan';
import SubmitReveal, { PRIVACY_HINT, WhyHow } from './SubmitReveal';
import WidaSheet from '@/components/wida/WidaSheet';
import { loadClassLevels, saveClassLevels } from '@/lib/eld/classLevels';
import { Check, Icon, Sheet, SheetTop, cx } from '@/components/prep/parts';
import s from '@/components/prep/prep.module.css';
import p from './plan.module.css';

const STEPS: { key: StepKey; name: string; min: number; blurb: string }[] = [
  { key: 'endGoal', name: 'Understand the End Goal', min: 3, blurb: 'What will students be able to do by the end? This shapes every other decision.' },
  { key: 'clo', name: 'Content Language Objective(s)', min: 4, blurb: 'Pin the language your students need to talk about the math. The content goal says what they\u2019re doing; the language goal says how they\u2019ll say it.' },
  { key: 'coolDown', name: 'Do the Cool-Down', min: 4, blurb: 'Do the cool-down yourself as a strong student, then compare your reasoning against IM\u2019s response and the language goal.' },
  { key: 'activities', name: 'Planning for Lesson Activities', min: 12, blurb: 'Choose which activities to practice tonight. The crux is always included; each one adds a few minutes to your practice time.' },
  { key: 'lessonSynthesis', name: 'Lesson synthesis', min: 2, blurb: 'Step back. Does the whole lesson flow? Adjust the shape if needed.' },
  { key: 'record', name: 'Planning record', min: 1, blurb: 'Everything you planned, in one place. Print or copy it for tomorrow\u2019s lesson.' },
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
/** Plain-English section titles for Step 4 UI (CARD_NAME stays for data keys / Step 6). */
const SECTION_TITLE: Record<ActCard, string> = {
  '4A': 'Solve the problem',
  '4B': 'Common errors',
  '4C': 'Launch with 3 Reads',
  '4D': 'Monitor during work',
  '4E': 'Wrap up the activity',
  '4F': 'Practice out loud',
};
/** Plain-English one-clause glosses so a new teacher knows what each routine does in a room. */
const ROUTINE_GLOSS: Record<string, string> = {
  'MLR1: Stronger and Clearer Each Time': 'Students draft, press a partner for details, then revise',
  'MLR2: Collect and Display': 'You write up students’ words as a shared reference',
  'MLR3: Clarify, Critique, Correct': 'Students inspect a flawed solution and revise it together',
  'MLR4: Information Gap Cards': 'Partners hold different clues and ask questions to bridge the gap',
  'MLR5: Co-Craft Questions': 'Students look at a situation first and write their own math questions',
  'MLR6: Three Reads': 'Students read the problem three ways before starting',
  'MLR7: Compare and Connect': 'Students compare two strategies and connect how they match',
  'MLR8: Discussion Supports': 'Structured questions that help students talk about the math',
  'Notice and Wonder': 'Students share what they notice and wonder before solving',
  'Which One Doesn’t Belong?': 'Students argue why each of four items could be the odd one out',
  'Number Talk': 'Quick mental math where students share and compare strategies',
  'Think Pair Share': 'Quiet think time, quick partner check, then share with the class',
  'Take Turns': 'Partners alternate explaining steps while the other checks and asks',
  'Poll the Class': 'Quick class vote to surface guesses before investigating',
  'True or False': 'Students decide if a math statement holds and justify why',
  'Group Presentations': 'Small groups share their work for classmates to compare and question',
  'Anticipate, Monitor, Select, Sequence, Connect': 'Walk the room, pick key student work, and order who shares',
};
/** #24: the IM text each card's button opens, verbatim with credit. */
const IM_TEXT = { overview: 'IM activity overview', launch: 'IM launch', synth: 'IM activity synthesis' } as const;
type ImPart = keyof typeof IM_TEXT;
const SLOT = { 'warm-up': 'Warm-up', activity: 'Activity', optional: 'Optional', 'cool-down': 'Cool-down' } as const;
const BANDS = ['emerging', 'developing', 'expanding'] as const;
const BAND_LEVELS = { emerging: 'Levels 1–2', developing: 'Levels 3–4', expanding: 'Levels 5–6' } as const;
const HOME: Record<'lower' | 'higher', string> = { lower: HOME_FIRST, higher: HOME_FALLBACK };
const BEING_UPDATED = 'Premo’s version of this card is being updated for this lesson. Your own work still saves and prints.';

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

// v13 comes in as a prop from the server page: importing v13Content here would send every lesson's
// v13 file to the browser.
export default function PlanApp({ lesson, plan, v13 }: { lesson: U3Lesson; plan: PlanLesson; v13: V13Lesson | null }) {
  const code = lesson.im.code;
  const cruxId = lesson.premo.crux;
  const [initial, setInitial] = useState<PlanState | null>(null);
  useEffect(() => {
    let live = true;
    // A new plan starts from the class's levels picked before, in Prep or Collab (classLevels.ts).
    const fresh = (): PlanState => ({ ...freshPlan(cruxId), levels: loadClassLevels() });
    planStore.resolve(code, cruxId).then(
      (x) => live && setInitial(x ?? fresh()),
      () => live && setInitial(fresh()),
    );
    return () => {
      live = false;
    };
  }, [code, cruxId]);
  if (!initial) return <main style={{ maxWidth: 560, margin: '0 auto', padding: 24, color: 'var(--color-ink-muted)' }}>Loading your plan…</main>;
  return <Planner lesson={lesson} plan={plan} v13={v13} initial={initial} />;
}

function Planner({ lesson, plan, v13, initial }: { lesson: U3Lesson; plan: PlanLesson; v13: V13Lesson | null; initial: PlanState }) {
  const { im, premo } = lesson;
  const code = im.code;
  const cruxId = premo.crux;
  const [st, setSt] = useState<PlanState>(initial);
  const [sheet, setSheet] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  /** The last save failed (private mode, storage full): the teacher must be told, not shown "Saved". */
  const [saveFailed, setSaveFailed] = useState(false);
  useEffect(() => {
    if (!canStore()) setSaveFailed(true);
  }, []);

  // ------------------------------------------------------------- saving (#20)
  // Shortly after typing stops, on blur and Submit (SubmitReveal calls onSave), and when the
  // page is hidden or closed. Every save goes through planStore.
  const stRef = useRef(st);
  stRef.current = st;
  const dirty = useRef(false);
  const flush = useCallback(async () => {
    dirty.current = false;
    const ok = await planStore.save(code, stRef.current).then(
      () => true,
      () => false,
    );
    setSaveFailed(!ok);
    return ok;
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
  const chosen = useMemo(() => im.activities.filter((a) => a.id === cruxId || st.activitiesSelected.includes(a.id)).map((a) => a.id), [im.activities, st.activitiesSelected, cruxId]);
  const crux = actIm(cruxId)!;
  const hasCool = (im.coolDown.task ?? []).length > 0;
  // A lesson IM gives no cool-down (6.3.17, 6.7.19, 7.6.23, 7.7.17, 7.8.20) plans the closing check in Step 3 instead.
  const stepName = (k: StepKey) => (k === 'coolDown' && !hasCool ? 'Write the Closing Check' : STEPS.find((x) => x.key === k)!.name);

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

// Step 4's place: "select", or the activity id for a chosen activity.
  const seq = useMemo(() => ['select', ...chosen], [chosen]);
  const rawCursor = st.actCursor === 'select' ? 'select' : st.actCursor.split(':')[0];
  const curIdx = Math.max(0, seq.indexOf(rawCursor));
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
    <button type="button" className={p.actLink} onClick={() => setSheet(`im:${part}:${id}`)}>
      {IM_TEXT[part]} {Icon.expand}
    </button>
  );
  /** IM's full notes for an activity (task, response, misconceptions, supports), as in v1.2.0. */
  const notesButton = (id: string, label = 'View IM’s notes') => (
    <button type="button" className={p.actLink} onClick={() => setSheet(`act:${id}`)}>
      {label} {Icon.expand}
    </button>
  );
  /** A routine IM lists, opening the routine sheet. Shows a plain-English gloss instead of the raw MLR code. */
  const routineChip = (name: string) => {
    if (!findRoutine(name)) return <span key={name} className={cx(s.pill, s.pillAct)}>{name}</span>;
    const gloss = ROUTINE_GLOSS[name] ?? routineTitle(name);
    return (
      <div key={name} className={s.row} style={{ gap: 6 }}>
        <span className={s.lab} style={{ marginBottom: 0 }}>How you run it</span>
        <button type="button" className={s.routineLink} onClick={() => setSheet(`rt:${name}`)}>
          {gloss} {Icon.expand}
        </button>
      </div>
    );
  };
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
  const stepGoal = () => (
    <div className={s.stackLg}>
      <section className={cx(p.contentBlock, s.stack)}>
        <p className={p.goalSans}>
          <MathText>{premo.goal}</MathText>
        </p>
        <p className={p.supporting}>
          <MathText>{plan.story}</MathText>
        </p>
        <details className={s.more}>
          <summary>IM&rsquo;s lesson narrative and goals</summary>
          <div className={s.stack}>
            <IMLines lines={im.narrative} />
            <ul className={s.clean}>
              {im.goals.map((g, i) => (
                <li key={i}>
                  <MathText>{g.text}</MathText>
                </li>
              ))}
            </ul>
            <p className={cx(s.small, s.muted)}>
              <b>Builds on:</b> <MathText>{plan.previous}</MathText>
            </p>
          </div>
        </details>
      </section>
      <section className={p.arcSection}>
        <div className={p.arcHeader}>
          <span className={s.lab} style={{ fontSize: 14, color: 'inherit' }}>Activities</span>
          <span className={p.arcSub}>This lesson has {im.activities.length} activities. Tap any for IM&rsquo;s full notes. The crux is the one you&rsquo;ll practice.</span>
        </div>
        <ol className={s.tl}>
          {im.activities.map((a) => (
            <li key={a.id} className={cx(a.id === cruxId && s.tlCrux)}>
              <span className={s.tlTime}>{a.minutes ?? '?'}m</span>
              <div className={p.actBlock}>
                <div className={p.actInfo}>
                  <span className={p.actTitle}>{a.id} &middot; {a.title}</span>
                  <span className={cx(s.pill, a.id === cruxId && s.pillCrux)}>{a.id === cruxId ? 'Crux' : SLOT[a.slot]}</span>
                </div>
                {premo.watchFor[a.id] && (
                  <p className={s.tlWatch}>
                    <MathText>{premo.watchFor[a.id]}</MathText>
                  </p>
                )}
                <button type="button" className={p.actLink} onClick={() => setSheet(`act:${a.id}`)}>
                  View IM&rsquo;s notes {Icon.expand}
                </button>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <p className={cx(s.muted, s.small)}>
        You&rsquo;ve got the shape of the lesson. Next step shifts focus to the language.
      </p>
    </div>
  );

// ------------------------------------------------------------- Step 2
  const stepClo = () => (
    <div className={s.stackLg}>
      {/* Orientation */}
      <section className={cx(p.contentBlock, s.stack)}>
        <p className={p.goalSans}>
          This is where you pin the language your students need to talk about the math.
        </p>
        <p className={p.supporting}>
          The content goal says what they&rsquo;re doing. The language goal says how they&rsquo;ll say it out loud or in writing.
        </p>
      </section>
      {/* Hairline Reference */}
      <section className={cx(s.stack, s.ref)}>
        <span className={s.lab}>Learning Goals</span>
        <Lines xs={v13?.learningGoals.length ? v13.learningGoals : im.goals.map((g) => g.text)} />
        <span className={cx(s.muted, s.small)}>
          From IM&rsquo;s goal: <MathText>{plan.clo.imGoal}</MathText>
          {plan.clo.progressionNote && <> {plan.clo.progressionNote}</>}
        </span>
        <span className={s.lab}>Language Demands</span>
        <dl className={s.kv}>
          {plan.clo.demand && (
            <>
              <dt>Students must communicate</dt>
              <dd><MathText>{plan.clo.demand}</MathText></dd>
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
        <details className={s.more}>
          <summary>Language supports and sentence frames</summary>
          <div className={s.stack}>
            {framesBox}
            <span className={cx(s.muted, s.small)}>Supports for other levels come in Step 4 and on the posted board.</span>
          </div>
        </details>
      </section>
      {/* Transition */}
      <p className={cx(s.muted, p.supporting)}>You&rsquo;ve seen the goals and language demands. Now write your own Content &amp; Language Objective for today.</p>
      {/* Prompt Card */}
      <section className={cx(s.card, s.stack)}>
        <div className={s.row}>
          <span className={p.actTitle}>Activity {crux.id} &middot; {crux.title}</span>
          <span className={cx(s.pill, s.pillCrux)}>Crux</span>
        </div>
        <div className={s.row} style={{ gap: 16 }}>
          <button type="button" className={p.actLink} onClick={() => setSheet(`act:${cruxId}`)}>
            View IM&rsquo;s notes {Icon.expand}
          </button>
          <button type="button" className={p.actLink} onClick={() => setSheet('crux-task')}>
            View the crux task {Icon.expand}
          </button>
        </div>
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
              <span className={cx(s.muted, s.small)}>Blends IM&rsquo;s Learning Goals with today&rsquo;s Language Demands.</span>
            </div>
          }
        />
      </section>
    </div>
  );

  // ------------------------------------------------------------- Step 3
const stepCool = () => (
    <div className={s.stackLg}>
      {hasCool ? (
        <section className={cx(s.stack, s.ref)}>
          <span className={s.eyebrow}>
            Cool-down · {v13?.coolDown.minutes ?? im.coolDown.minutes ?? 5} min{v13?.coolDown.type ? ` · ${v13.coolDown.type}` : ''} · {im.coolDown.title}
          </span>
          <IMLines lines={im.coolDown.task} fill={fill('cool', im.coolDown.response, !!st.reveals.coolDown)} />
          <p className={cx(s.muted, p.supporting)}>
            {(im.coolDown.task ?? []).some((l) => l.includes('|'))
              ? 'Fill in the table or diagram, write your reasoning, then say it out loud.'
              : 'Write your answer and reasoning, then say it out loud.'}
          </p>
        </section>
      ) : (
        <section className={cx(s.stack, s.ref)}>
          <span className={s.eyebrow}>No cool-down in IM for this lesson</span>
          <p>Write what a strong student would say at the lesson's closing check. What to look for:</p>
          <p className={cx(s.muted, p.say)}>
            <MathText>{plan.clo.lookFor}</MathText>
          </p>
        </section>
      )}
      <p className={cx(s.muted, p.supporting)}>
        {hasCool
          ? 'You\u2019ve seen the task. Now write the response as a strong student would.'
          : 'You\u2019ve seen what to look for. Now write the response as a strong student would.'}
      </p>
      <section className={cx(s.card, s.stack)}>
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
          revealTitle={"Premo\u2019s exemplar"}
          reveal={
            v13?.coolDown.exemplar ? (
              <ExemplarView ex={v13.coolDown.exemplar} />
            ) : !hasCool && (plan.clo.exemplar || plan.lessonSynthesis.check.sounds) ? (
              <div className={s.stack} style={{ gap: 8 }}>
                {plan.clo.exemplar && (
                  <div className={s.flat}>
                    <span className={s.lab}>What a strong explanation sounds like</span>
                    <p style={{ margin: 0 }}>
                      <MathText>{plan.clo.exemplar}</MathText>
                    </p>
                  </div>
                )}
                {plan.lessonSynthesis.check.sounds && (
                  <div className={s.flat}>
                    <span className={s.lab}>At the closing check</span>
                    <p style={{ margin: 0 }}>
                      <MathText>{q(plan.lessonSynthesis.check.question)}</MathText>
                    </p>
                    <p style={{ margin: 0 }}>
                      <MathText>{q(plan.lessonSynthesis.check.sounds)}</MathText>
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <>
                {(im.coolDown.response ?? []).length > 0 && (
                  <div className={s.flat}>
                    <span className={s.lab}>Correct answer · IM's response</span>
                    <IMLines lines={im.coolDown.response} />
                  </div>
                )}
                {beingUpdated}
              </>
            )
          }
          afterReveal={
            <div className={s.stack} style={{ gap: 6 }}>
              <h3>Would your answer show these?</h3>
              <div className={s.checks}>
                {[...im.targets, ...((im.coolDown.task ?? []).length ? [plan.clo.lookFor] : [])].map((t, i) => (
                  <Check key={i} on={!!st.ticks[`cool#${i}`]} onClick={() => toggle('ticks', `cool#${i}`)}>
                    <MathText>{t}</MathText>
                  </Check>
                ))}
              </div>
            </div>
          }
        />
      </section>
    </div>
  );

  // ------------------------------------------------------------- Step 4
const stepSelect = () => (
    <div className={s.stack}>
      <p className={cx(s.muted, p.supporting)}>
        For each activity you choose, you’ll solve the problem yourself, then plan how you’ll launch, monitor, and practice key moments.
      </p>
      {im.activities.map((a) => {
        const isCrux = a.id === cruxId;
        const locked = isCrux;
        const on = st.activitiesSelected.includes(a.id) || isCrux;
        return (
          <Check key={a.id} on={on} disabled={locked} onClick={() => !locked && update((x) => ({ activitiesSelected: x.activitiesSelected.includes(a.id) ? x.activitiesSelected.filter((y) => y !== a.id) : [...x.activitiesSelected, a.id] }))}>
            <span className={s.stack} style={{ gap: 2 }}>
              <span className={s.row} style={{ gap: 8 }}>
                <b>{a.id} · {a.title}</b>
                <span className={cx(s.pill, isCrux && s.pillCrux)}>{isCrux ? 'Crux' : SLOT[a.slot]}</span>
                {isCrux && <span className={cx(s.pill, s.pillReq)}>Required</span>}
                {a.minutes != null && <span className={cx(s.muted, s.small)} style={{ marginLeft: 'auto' }}>{a.minutes} min in class</span>}
              </span>
              <span className={cx(s.muted, s.small)}>About {PER_ACTIVITY} min to plan</span>
            </span>
          </Check>
        );
      })}
      <p className={cx(s.muted, s.small)}>
        About {PER_ACTIVITY * chosen.length} minutes total for what you chose. The warm-up is never required.
      </p>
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
      {plan.cuts.length > 0 && (
        <details className={s.more}>
          <summary>If you run short</summary>
          <div className={cx(s.stack, s.small)}>
            <p className={cx(s.muted, s.small)}>Listed in cut priority — first goes first if time runs out.</p>
            <ul className={s.clean}>
              {plan.cuts.map((c, i) => (
                <li key={i}>
                  <b>{c.activityId}</b> — <MathText>{c.note}</MathText>
                </li>
              ))}
            </ul>
          </div>
        </details>
      )}
    </div>
  );

  const taskBox = (id: string, revealedKey: string) => {
    const a = actIm(id)!;
    return <IMLines lines={a.task} fill={fill(`task:${id}`, a.response, !!st.reveals[revealedKey])} />;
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
        <WhyHow why={launch?.why && <MathText>{launch.why}</MathText>} how={launch?.runIt?.length ? <Lines xs={launch.runIt} /> : undefined} />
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
          Choose how you’ll practice this activity. Say what you’ll say out loud.
        </p>
        <section className={p.optionCard}>
          <span className={s.lab}>Option 1</span>
          <b>Practice the 3 Reads launch with your coach</b>
          <span className={cx(s.muted, s.small)}>Say your prompt for each read, and what you want to hear after it, from “Launch with 3 Reads”.</span>
        </section>
        <section className={cx(p.optionCard, s.stack)}>
          <span className={s.lab}>Option 2</span>
          <b>Responding to misconceptions</b>
          <span className={cx(s.muted, s.small)}>For each error, say and then type how you’d respond, using your back pocket questions. Then compare with Premo’s.</span>
          {myBpqs.length > 0 && (
            <details className={s.more}>
              <summary>Your back pocket questions from “Common errors”</summary>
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
          <b>Practice facilitating the synthesis with your coach</b>
          <span className={cx(s.muted, s.small)}>Ask your prompts and connecting questions, then say the stamp, from “Wrap up the activity”.</span>
        </section>
      </>
    );
  };

  const CARD_VIEW: Record<ActCard, (id: string) => ReactNode> = { '4A': card4A, '4B': card4B, '4C': card4C, '4D': card4D, '4E': card4E, '4F': card4F };

  /** Grounding copy & contextual routine for each Step 4 section (2a194dd 4-beat anatomy). */
  const sectionContext = (id: string, c: ActCard): { where: string; aim: string; routine?: string } => {
    const a = actIm(id);
    if (c === '4A') {
      const rc = rcard(id, 'math');
      return {
        where: rc?.where ?? 'Before class. Solve the task students do today.',
        aim: rc?.aim ?? 'Know the answer and the strategies students might use before you teach.',
        routine: rc?.routine,
      };
    }
    if (c === '4B') {
      return {
        where: 'Before class. Think through the stumbling blocks students hit once they start solving.',
        aim: 'Have a back-pocket question ready for each error so you guide thinking instead of giving the answer.',
      };
    }
    if (c === '4C') {
      const rc = rcard(id, 'rounds');
      return {
        where: rc?.where ?? 'Opening the activity. Before students solve, help everyone make sense of the problem.',
        aim: rc?.aim ?? 'Students understand the context, quantities, and what the question asks before anyone calculates.',
        routine: rc?.routine ?? 'MLR6: Three Reads',
      };
    }
    if (c === '4D') {
      const rc = rcard(id, 'release');
      return {
        where: rc?.where ?? 'After the launch. Students are moving into independent or partner work time.',
        aim: rc?.aim ?? 'Set clear expectations, circulate with purpose, and spot the student work you want to share.',
        routine: rc?.routine,
      };
    }
    if (c === '4E') {
      const rc = rcard(id, 'synthesis');
      return {
        where: rc?.where ?? 'Closing the activity. Pull the class back together around the key mathematical idea.',
        aim: rc?.aim ?? 'Connect students’ strategies and stamp the takeaway in today’s language.',
        routine: rc?.routine ?? (id === cruxId ? plan.crux.synthesis.routine : a?.routines.find((r) => r !== 'MLR6: Three Reads')),
      };
    }
    return {
      where: 'Before class. You’ve planned the launch, common errors, and wrap-up.',
      aim: 'Hear your own words out loud once before class so the key moments feel natural.',
    };
  };

  const stepActivities = () => {
    if (cursor === 'select') return stepSelect();
    const id = cursor;
    return (
      <div className={s.stackLg}>
        {ACT_CARDS.map((c) => {
          const ctx = sectionContext(id, c);
          return (
            <section key={c} id={`sec-${id}-${c}`} className={cx(s.card, s.stack)}>
              <span className={p.actTitle}>{SECTION_TITLE[c]}</span>
              <span className={s.lab}>Where we are</span>
              <p className={s.small} style={{ marginTop: -2 }}><MathText>{ctx.where}</MathText></p>
              <span className={s.lab}>Where we’re headed</span>
              <p className={s.small} style={{ marginTop: -2 }}><MathText>{ctx.aim}</MathText></p>
              {ctx.routine && routineChip(ctx.routine)}
              {CARD_VIEW[c](id)}
              {flagBox(`${id}:${c}`)}
            </section>
          );
        })}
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
          <b>While you say them:</b> <MathText>{plan.lessonSynthesis.pointTo}</MathText>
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
  // ------------------------------------------------------------- planning record document
  // WP7, shaped by Josh's Dec 4 notes: "teachers' submitted and revised responses, along with the
  // relevant criteria and AI-generated guidance" in the printable planning record.
  // IPP order; on every card: criteria, then the teacher's work, then Premo's guidance.
  type Field = { label: string; text: string; first?: string };
  type Card = {
    kind: 'card';
    title: string;
    /** R11: the lesson section this card belongs to (null: none, e.g. 4F, the end goal). */
    sec?: Section | null;
    criteria?: string;
    mine: Field[];
    premo: Field[];
    table?: { mine: [string, string][]; premo: [string, string][]; first?: string };
    seenFirst?: boolean;
    footer?: string;
    /** Column headings; defaults to Mine / Premo's. */
    cols?: [string, string];
    tag?: string;
  };
  type Block = Card | { kind: 'note'; label?: string; text: string; muted?: boolean };
  type Sec = { title: string; blocks: Block[] };
  const BPQ_COLS: [string, string] = ['Anticipated error/misconception', 'Back pocket question'];
  const withPremo = !st.shown['rec:noPremo'];
  const seenFirst = (...keys: string[]) => keys.some((key) => !!st.reveals[key] && !st.reveals[key].withInput);
  const keyLabel = (key: string) => {
    const step = STEPS.find((x) => x.key === key);
    if (step) return stepName(step.key);
    const [id, card] = key.split(':') as [string, ActCard];
    return `${id} ${card} ${CARD_NAME[card] ?? ''}`.trim();
  };
  const coolCells = () => {
    const tables = (im.coolDown.task ?? []).filter((l) => l.includes('|'));
    // Bars inside \( … \) are absolute values, not cell borders (see MathText's cells).
    const header = (tables[0] ?? '').replace(/\\\([\s\S]*?\\\)/g, (m) => m.replace(/\|/g, '¦')).replace(/^\|\s?/, '').split(/\s*\|\s*/).map((c) => c.replace(/¦/g, '|'));
    return Object.entries(st.cells)
      .filter(([k, v]) => k.startsWith('cool:') && v.trim())
      .map(([k, v]) => {
        const [, , row, col] = k.split(':');
        return `${header[Number(col)] || 'value'} (row ${Number(row) + 1}): ${v.trim()}`;
      });
  };
  const join = (xs?: string[] | null) => (xs?.length ? xs.join(' ') : '');
  /** The teacher's answer, with the version they first submitted when they later changed it. */
  const mineF = (label: string, text: string, field?: string): Field[] => {
    const t = text.trim();
    if (!t) return [];
    const first = field ? st.firstTry[field] : undefined;
    return [{ label, text: t, first: first && first !== t ? first : undefined }];
  };
  /** Submit-then-reveal holds in the record too: Premo's version of a card shows only once the teacher has revealed it. */
  const opened = (...keys: string[]) => keys.some((key) => !!st.reveals[key]);
  const premoF = (label: string, text: string | null | undefined, open: boolean): Field[] =>
    withPremo && open && text?.trim() ? [{ label, text: text.trim() }] : [];
  const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim();
  const READ_SHORT = ['context', 'given and asked', 'strategies'];
  /** One activity's cards, 4A–4F; null when the teacher wrote nothing for it. */
  const actCards = (id: string): Block[] => {
    const ap = actOf(id);
    const v = actV(id);
    const k = (c: string) => `${id}:${c}`;
    const rows = ap.misconceptions.filter((r) => r.error.trim() || r.bpq.trim()).map((r) => [r.error.trim(), r.bpq.trim()] as [string, string]);
    const mineQs = new Set(rows.map((r) => norm(r[1])).filter(Boolean));
    const mineEs = new Set(rows.map((r) => norm(r[0])).filter(Boolean));
    const premoRows = premoPairs(id)
      .filter((r) => !mineQs.has(norm(r.bpq)) && !mineEs.has(norm(r.error)))
      .map((r) => [r.error, r.bpq] as [string, string]);
    const first4B = st.firstTry[k('4B')];
    const errs = rehearsalErrors(id);
    const cards: Card[] = [
      {
        kind: 'card',
        title: `4A ${CARD_NAME['4A']}`,
        criteria: 'Exemplar uses the language demands and the sentence frame; 1–2 student strategies to monitor for.',
        mine: [...mineF('My exemplar', ap.exemplar, `${k('4A')}:ex`), ...mineF('Strategies I anticipate', ap.strategies, `${k('4A')}:strat`)],
        premo: [...premoF('Exemplar', v?.exemplar?.strongSentence ?? join(v?.exemplar?.imResponse), opened(k('4A'))), ...premoF('Strategies (IM)', join(v?.strategies), opened(k('4A')))],
        seenFirst: seenFirst(k('4A')),
      },
      {
        kind: 'card',
        title: `4B ${CARD_NAME['4B']}`,
        criteria: 'Errors and misconceptions specific to this task, each with a back pocket question.',
        mine: [],
        premo: [],
        table: { mine: rows, premo: withPremo && opened(k('4B')) ? premoRows : [], first: first4B && first4B !== rowsText(ap.misconceptions) ? first4B : undefined },
        seenFirst: seenFirst(k('4B')),
      },
      {
        kind: 'card',
        title: `4C ${CARD_NAME['4C']}`,
        criteria: 'What do you want to hear after each read?',
        mine: [
          ...READS.flatMap((r, i) => mineF(`Read ${i + 1} · ${READ_SHORT[i] ?? ''}`, ap.reads[r.key], `${k('4C')}:${r.key}`)),
          ...mineF('My 3 Reads script', ap.launchScript),
        ],
        premo: READS.flatMap((r, i) => premoF(`Read ${i + 1} · ${READ_SHORT[i] ?? ''}`, v?.reads?.[r.key], opened(`${k('4C')}:${r.key}`))),
        seenFirst: seenFirst(...READS.map((r) => `${k('4C')}:${r.key}`)),
      },
      {
        kind: 'card',
        title: `4D ${CARD_NAME['4D']}`,
        criteria: 'Directions and criteria for success for the language students use; how students work; strategies to monitor for.',
        mine: [
          ...mineF('Directions and criteria for success', ap.monitor.directionsCfs, `${k('4D')}:cfs`),
          ...mineF('How students work', ap.monitor.grouping, `${k('4D')}:grp`),
          ...mineF('Strategies to monitor for', ap.monitor.strategies, `${k('4D')}:mon`),
          ...mineF('My send-to-work script', ap.monitorScript),
        ],
        premo: [
          ...premoF('Directions and criteria for success', v?.monitor?.directionsCfs, opened(k('4D'))),
          ...premoF('How students work', v?.monitor?.grouping, opened(k('4D'))),
          ...premoF('Strategies to monitor for', v?.monitor?.strategies, opened(k('4D'))),
        ],
        seenFirst: seenFirst(k('4D')),
      },
      {
        kind: 'card',
        title: `4E ${CARD_NAME['4E']}`,
        criteria: 'Prompts and connecting questions that push students toward the stamp; the stamp written with the language demands and the frame.',
        mine: [...mineF('Prompts and connecting questions', ap.synthesis.prompts, `${k('4E')}:prompts`), ...mineF('Stamp', ap.synthesis.stamps, `${k('4E')}:stamps`)],
        premo: [...premoF('Prompts and connecting questions', join(v?.synthesis?.prompts), opened(k('4E'))), ...premoF('Stamp', join(v?.synthesis?.stamps), opened(k('4E')))],
        seenFirst: seenFirst(k('4E')),
      },
      {
        kind: 'card',
        title: `4F ${CARD_NAME['4F']}`,
        criteria: 'Respond to the error with a question that sends the student back to the task.',
        mine: ap.rehearsal.flatMap((r) => mineF(`Responding to: ${errs.find((x) => x.ref === r.errorRef)?.error ?? 'an error since removed'}`, r.response, `${k('4F')}:${r.errorRef}`)),
        premo: ap.rehearsal.length
          ? ap.rehearsal.flatMap((r) => premoF('Premo’s response', errs.find((x) => x.ref === r.errorRef)?.premo, opened(`${k('4F')}:${r.errorRef}`)))
          : errs.filter((e) => e.premo).slice(0, 2).flatMap((e) => premoF(`Responding to: ${e.error}`, e.premo, opened(`${k('4F')}:${e.ref}`))),
        seenFirst: seenFirst(...ap.rehearsal.map((r) => `${k('4F')}:${r.errorRef}`)),
        footer: 'Option 1 (3 Reads launch) and Option 3 (facilitating synthesis): practice with your coach.',
      },
    ];
    for (const c of cards) if (c.kind === 'card') c.sec = sectionOfActCard(c.title.slice(0, 2));
    return cards;
  };
  /** Whether the teacher wrote anything for an activity (so unchecking it later doesn't drop their work from the record). */
  const actHasWork = (id: string) => {
    const a = st.act[id];
    if (!a) return false;
    const texts = [a.exemplar, a.strategies, a.launchScript, a.monitorScript, ...Object.values(a.reads), ...Object.values(a.monitor), ...Object.values(a.synthesis), ...a.misconceptions.flatMap((r) => [r.error, r.bpq]), ...a.rehearsal.map((r) => r.response)];
    return texts.some((t) => t.trim());
  };
  const lessonNo = im.code.split('.').pop();
  const docSections = (): Sec[] => {
    const out: Sec[] = [];
    const coolLine = hasCool ? `Cool-down · ${v13?.coolDown.minutes ?? im.coolDown.minutes ?? 5} min${v13?.coolDown.type ? ` · ${v13.coolDown.type}` : ''} · ${im.coolDown.title}` : '';
    const firstSentence = (t: string) => (t.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? t).trim();
    out.push({
      title: '1. Understand the end goal',
      blocks: [
        {
          kind: 'card',
          title: 'The end goal',
          cols: ['Key ideas by activity', 'Cool-down'],
          mine: [
            {
              label: '',
              text: im.activities
                .filter((a) => actV(a.id)?.stamp)
                .map((a) => `${a.id}${a.id === cruxId ? ' (crux)' : ''}: ${firstSentence(actV(a.id)!.stamp!)}`)
                .join('\n'),
            },
          ],
          premo: hasCool
            ? [{ label: `${v13?.coolDown.minutes ?? im.coolDown.minutes ?? 5} min${v13?.coolDown.type ? ` · ${v13.coolDown.type}` : ''}`, text: im.coolDown.title ?? 'Cool-down' }]
            : [{ label: '', text: 'No cool-down in this lesson.' }],
        },
      ],
    });
    const frames = v13?.frames ?? [];
    const cloMine = [...mineF('My CLO', st.clo.teacherDraft, 'clo'), ...mineF('Saved in v1.2.0: my strong sentence at the crux', st.legacy?.cruxSentence ?? '')];
    out.push({
      title: '2. Content language objective(s)',
      blocks: [
        {
              kind: 'card',
              title: 'Content language objective',
              sec: 'language',
              tag: `Language demands: ${(plan.clo.functions ?? [plan.clo.function]).join(' + ')} · ${plan.clo.precise.join(', ')}`,
              criteria: 'Content from IM’s learning goals; language says how students will communicate, using the language demands.',
              mine: cloMine,
              premo: [
                ...premoF('Content', v13?.clo.content ?? plan.clo.board.content, opened('clo')),
                ...premoF('Language', v13?.clo.language ?? plan.clo.board.language, opened('clo')),
              ],
              seenFirst: seenFirst('clo'),
              footer: frames.length ? `Sentence frames (WIDA 3–4): ${frames.join(' · ')}` : undefined,
            },
      ],
    });
    if (hasCool) {
      const cells = coolCells();
      const mine = [...(cells.length ? [{ label: 'My table', text: cells.join('; ') }] : []), ...mineF('My exemplar response', st.coolDown.exemplar, 'coolDown')];
      out.push({
        title: '3. Do the cool-down',
        blocks: [
          {
                kind: 'card',
                title: 'Cool-down exemplar',
                sec: 'coolDown',
                criteria: 'Correct answer, with an explanation that uses the language demands and elements of the sentence frame.',
                mine,
                premo: premoF('Exemplar', v13?.coolDown.exemplar?.strongSentence ?? join(v13?.coolDown.exemplar?.imResponse), opened('coolDown')),
                seenFirst: seenFirst('coolDown'),
              },
        ],
      });
    } else if (st.coolDown.exemplar.trim()) {
      // No cool-down in this lesson: Step 3 asks for the closing check instead, and that answer prints.
      out.push({
        title: '3. The closing check',
        blocks: [
          {
            kind: 'card',
            title: 'Closing check exemplar',
            sec: 'lessonSynthesis',
            criteria: 'What a strong student would say at the lesson’s closing check, using the language demands.',
            mine: mineF('My exemplar response', st.coolDown.exemplar, 'coolDown'),
            // The same Premo version Step 3 reveals for a lesson with no cool-down.
            premo: [
              ...premoF('Strong explanation', plan.clo.exemplar, opened('coolDown')),
              ...premoF('Closing check answer', plan.lessonSynthesis.check.sounds ? q(plan.lessonSynthesis.check.sounds) : null, opened('coolDown')),
            ],
            seenFirst: seenFirst('coolDown'),
          },
        ],
      });
    }
    // Chosen activities, plus any the teacher wrote for and later unchecked: their work still prints.
    for (const a of im.activities.filter((x) => chosen.includes(x.id) || actHasWork(x.id))) {
      const off = !chosen.includes(a.id);
      out.push({ title: `4. Planning for lesson activities · ${a.id} ${a.title}${off ? ' · not chosen in Step 4' : ''}${a.id === cruxId ? ' (crux)' : ''}`, blocks: actCards(a.id) });
    }
    const legacyScripts = Object.entries(st.legacy?.scripts ?? {}).filter(([, x]) => x.trim());
    if (legacyScripts.length)
      out.push({ title: 'Scripts saved in v1.2.0', blocks: legacyScripts.map(([key, x]) => ({ kind: 'note', label: plan.rehearsal?.find((c) => c.id === key)?.name ?? key, text: x.trim() })) });
    if (withPremo)
      out.push({
        title: '5. Lesson synthesis',
        blocks: [...plan.lessonSynthesis.ideas.map((t) => ({ kind: 'note' as const, text: t, muted: true })), { kind: 'note', label: 'Quick check', text: q(plan.lessonSynthesis.check.question), muted: true }],
      });
    const qs = Object.entries(st.coachFlags).filter(([, f]) => f.on);
    if (qs.length) out.push({ title: 'Questions for my coach', blocks: qs.map(([key, f]) => ({ kind: 'note', label: keyLabel(key), text: f.note.trim() || '(flagged, no question written)' })) });
    return out;
  };
  const docMeta = () => [`Planning record · Grade ${im.code.split('.')[0]} · Unit ${im.code.split('.')[1]} · Lesson ${lessonNo}`, `${today()} · ${levelsLine(levels)} · Crux ${cruxId} · ${VERSION_FULL}`];
  /** What the coach watches for in class (Step 6 screen), from the teacher's own plan; Premo's where they wrote nothing and have revealed it. */
  const checklist = (): Block[] => {
    const mineOr = (label: string, mine: string, premo?: string | null): Block[] =>
      mine.trim() ? [{ kind: 'note', label, text: mine.trim() }] : premo ? [{ kind: 'note', label, text: `${premo} (Premo’s)`, muted: true }] : [];
    const out: Block[] = [...mineOr('Says the CLO', st.clo.teacherDraft, opened('clo') ? `${v13?.clo.content ?? plan.clo.board.content} ${v13?.clo.language ?? plan.clo.board.language}` : null)];
    for (const id of chosen) {
      const a = actIm(id)!;
      const ap = actOf(id);
      const v = actV(id);
      const rows = ap.misconceptions.filter((r) => r.error.trim());
      out.push({ kind: 'note', label: `${a.id} ${a.title}${id === cruxId ? ' (crux)' : ''}`, text: '' });
      out.push(
        ...READS.flatMap((r, i) => mineOr(`Launch, Read ${i + 1}`, ap.reads[r.key])),
        ...mineOr('Criteria for success', ap.monitor.directionsCfs, opened(`${id}:4D`) ? v?.monitor?.directionsCfs : null),
        ...mineOr('Grouping', ap.monitor.grouping, opened(`${id}:4D`) ? v?.monitor?.grouping : null),
        ...mineOr('Monitors for', ap.monitor.strategies, opened(`${id}:4D`) ? v?.monitor?.strategies : null),
        ...(rows.length
          ? rows.map((r) => ({ kind: 'note' as const, label: 'Watch for', text: `${r.error.trim()}${r.bpq.trim() ? ` → asks ${q(r.bpq.trim())}` : ''}` }))
          : (opened(`${id}:4B`) ? premoPairs(id) : []).slice(0, 2).map((r) => ({ kind: 'note' as const, label: 'Watch for', text: `${r.error} → asks ${q(r.bpq)} (Premo’s)`, muted: true }))),
        ...mineOr('Stamp', ap.synthesis.stamps, opened(`${id}:4E`) ? join(v?.synthesis?.stamps) : null),
      );
    }
    out.push({ kind: 'note', label: 'Every lesson', text: '' }, ...LOOK_FORS.map((x) => ({ kind: 'note' as const, text: x.look })));
    return out;
  };
  /** Plain text for Copy, Share and Download: the same document, with Markdown headings and tables. */
  const record = () => {
    const L: string[] = [`# ${im.title}`, ...docMeta(), 'Teacher: ____________'];
    const tbl = (rows: [string, string][]) => [`| ${BPQ_COLS[0]} | ${BPQ_COLS[1]} |`, '| --- | --- |', ...rows.map((r) => `| ${r[0] || '—'} | ${r[1] || '—'} |`)];
    for (const x of docSections()) {
      L.push('', `## ${x.title}`);
      for (const b of x.blocks) {
        if (b.kind === 'note') {
          L.push(b.label ? (b.text ? `${b.label}: ${b.text}` : `${b.label}`) : `- ${b.text}`);
          continue;
        }
        L.push('', `### ${b.title}${b.seenFirst ? ' (Premo’s opened before writing)' : ''}`);
        if (b.criteria) L.push(`Criteria: ${b.criteria}`);
        if (!b.mine.length && !b.table?.mine.length) L.push('Mine: not written yet');
        for (const f of b.mine) {
          L.push(`${b.cols ? b.cols[0] : 'Mine'}${f.label ? ` · ${f.label}` : ''}: ${f.text}`);
          if (f.first) L.push(`  First submitted: ${f.first}`);
        }
        if (b.table) {
          if (b.table.mine.length) L.push('Mine:', ...tbl(b.table.mine));
          if (b.table.first) L.push('First submitted:', ...b.table.first.split('\n').map((l) => `  ${l}`));
          if (b.table.premo.length) L.push(b.table.mine.length ? 'Premo’s (rows not already in mine):' : 'Premo’s:', ...tbl(b.table.premo));
        }
        for (const f of b.premo) L.push(`${b.cols ? b.cols[1] : 'Premo’s'}${f.label ? ` · ${f.label}` : ''}: ${f.text}`);
        if (b.footer) L.push(...b.footer.split('\n'));
      }
    }
    return plain(L.join('\n'));
  };
  /** The document as a page: printed, and shown on screen under Preview. */
  const recordBody = (screen: boolean) => {
    const table = (rows: [string, string][], premo?: boolean) => (
      <table className={cx(p.ippTable, premo && p.ippPremoText)}>
        <thead>
          <tr>
            <th>{BPQ_COLS[0]}</th>
            <th>{BPQ_COLS[1]}</th>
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
    const fields = (fs: Field[]) =>
      fs.map((f, j) => (
        <div key={j} className={p.ippField}>
          {f.label && <p className={p.ippLab}>{f.label}</p>}
          <p>
            <MathText>{f.text}</MathText>
          </p>
          {f.first && (
            <p className={p.ippFirst}>
              First submitted: <s>{f.first}</s>
            </p>
          )}
        </div>
      ));
    return (
      <section className={cx(p.ipp, screen ? p.ippScreen : p.printRecord)} aria-hidden={screen ? undefined : 'true'}>
        <header className={p.ippHead}>
          <div>
            <p className={p.ippMeta}>{docMeta()[0]}</p>
            <h1>{im.title}</h1>
          </div>
          <div className={p.ippMetaR}>
            {docMeta()[1]}
            {!screen && <div>Teacher: ____________</div>}
          </div>
        </header>
        {docSections().map((x) => (
          <div key={x.title} className={p.ippSec}>
            <h2>
              {x.title.endsWith(' (crux)') ? (
                <>
                  {x.title.slice(0, -7)} <span className={cx(s.pill, s.pillCrux, p.recCrux)}>Crux</span>
                </>
              ) : (
                x.title
              )}
            </h2>
            {x.blocks.map((b, j) =>
              b.kind === 'note' ? (
                b.label && !b.text ? (
                  <h3 key={j} className={p.ippSub}>
                    {b.label}
                  </h3>
                ) : (
                  <p key={j} className={cx(p.ippNote, b.muted && p.ippMuted)}>
                    {b.label && <b>{b.label}: </b>}
                    <MathText>{b.text}</MathText>
                  </p>
                )
              ) : (
                <div key={j} className={cx(p.ippCard, secCls(b.sec ?? null))}>
                  <div className={p.ippCardHead}>
                    <span>{b.title}</span>
                    {b.tag && <span className={p.ippTagN}>{b.tag}</span>}
                    {b.seenFirst && <span className={p.ippTag}>Premo’s opened before writing</span>}
                    <SecTag sec={b.sec ?? null} />
                  </div>
                  {b.criteria && <p className={p.ippCrit}>Criteria: {b.criteria}</p>}
                  {b.table ? (
                    <div className={p.ippBody}>
                      <p className={p.ippCol}>Mine</p>
                      {b.table.mine.length ? table(b.table.mine) : <p className={p.ippEmpty}>Not written yet</p>}
                      {b.table.first && <p className={p.ippFirst}>First submitted: {b.table.first.split('\n').join('; ')}</p>}
                      {b.table.premo.length > 0 && (
                        <>
                          <p className={p.ippCol} style={{ marginTop: 8 }}>
                            {b.table.mine.length ? 'Premo’s · rows not already in mine' : 'Premo’s'}
                          </p>
                          {table(b.table.premo, true)}
                        </>
                      )}
                    </div>
                  ) : (
                    <div className={cx(p.ippTwo, !b.premo.length && p.ippOne)}>
                      <div>
                        <p className={p.ippCol}>{b.cols?.[0] ?? 'Mine'}</p>
                        {b.mine.length ? fields(b.mine) : <p className={p.ippEmpty}>Not written yet</p>}
                      </div>
                      {b.premo.length > 0 && (
                        <div className={b.cols ? undefined : p.ippPremo}>
                          <p className={p.ippCol}>{b.cols?.[1] ?? 'Premo’s'}</p>
                          {fields(b.premo)}
                        </div>
                      )}
                    </div>
                  )}
                  {b.footer && (
                    <p className={p.ippFoot}>
                      <MathText>{b.footer}</MathText>
                    </p>
                  )}
                </div>
              ),
            )}
          </div>
        ))}
      </section>
    );
  };
  const printRecord = () => recordBody(false);

  const stepRecord = () => (
    <div className={s.stackLg}>
      <section className={cx(s.card, s.stack)}>
        <p className={s.small}>Share your plan with your coach, or keep a copy in your planning folder.</p>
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
      <details className={p.secFold}>
        <summary>
          <h3>The language objective to post</h3>
        </summary>
        <div className={cx(s.card, s.stack)}>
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
        </div>
      </details>
      <details className={p.secFold}>
        <summary>
          <h3>What your coach will look for</h3>
        </summary>
        <div className={cx(s.card, s.stack)}>
        <p className={cx(s.muted, s.small)}>Built from your own plan. Where you haven’t written something yet, Premo’s version stands in.</p>
        {checklist().map((i, j) =>
          i.kind !== 'note' ? null : i.label && !i.text ? (
            <b key={j} style={{ marginTop: 6 }}>
              {i.label}
            </b>
          ) : (
            <p key={j} className={cx(s.small, i.muted && s.muted)} style={{ margin: 0 }}>
              {i.label && <b>{i.label}: </b>}
              <MathText>{i.text}</MathText>
            </p>
          ),
        )}
        </div>
      </details>
      {plan.beforeClass.length > 0 && (
        <details className={p.secFold}>
          <summary>
            <h3>Before class tomorrow</h3>
          </summary>
          <div className={cx(s.card, s.checks)}>
            {plan.beforeClass.map((t, i) => (
              <Check key={i} on={!!st.ticks[`bc#${i}`]} onClick={() => toggle('ticks', `bc#${i}`)}>
                <MathText>{t}</MathText>
              </Check>
            ))}
          </div>
        </details>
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
const activityDoneNext = () => {
    const id = cursor;
    const nx = seq[curIdx + 1];
    update((x) => {
      const a = x.act[id] ?? freshAct();
      const done = ACT_CARDS.filter((c) => !a.done.includes(c));
      const act = { ...x.act, [id]: { ...a, done: done.length ? [...a.done, ...done] : a.done } };
      let completion = x.completion;
      for (const c of ACT_CARDS) {
        if (chosen.every((y) => (act[y]?.done ?? []).includes(c))) completion = complete({ ...x, completion }, `act.${c}` as CompletionKey);
      }
      if (!nx) completion = complete({ ...x, completion }, 'activities' as CompletionKey);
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
      if (cursor === 'select') return btn(chosen.length ? `Start Activity ${chosen[0]}` : 'Choose an activity', () => goCursor(seq[1]), !chosen.length);
      const nx = seq[curIdx + 1];
      if (!nx) return btn(`Next: Step 5 “${stepName(STEPS[4].key)}”`, activityDoneNext);
      return btn(`Next: Activity ${nx}`, activityDoneNext);
    }
    return btn(`Next: Step ${stepIdx + 2} “${stepName(STEPS[stepIdx + 1].key)}”`, nextStep);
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
        <Link href={`/plan?unit=${unitCodeOf(im.code)}`} className={s.iconbtn} aria-label="Back to all lessons">
          {Icon.back}
        </Link>
        <div className={cx(s.ttl, p.ttlOneLine)}>
          <b>Grade {im.code.split('.')[0]} · Unit {im.code.split('.')[1]}</b>
        </div>
        <span />
      </div>
      <main className={cx(s.main, s.stackLg)}>
        {saveFailed && (
          <p className={p.saveWarn} role="alert">
            <b>Not saved on this device.</b> This browser isn’t storing your work (private browsing, or storage is full). Copy or download your plan from Step 6 before you close this page.
          </p>
        )}
        <section className={s.hero}>
          <div className={s.eyebrow}>Tonight · Lesson {im.code}</div>
          <h1>{im.title}</h1>
          <div className={s.meta}>
            <span>About {total} min</span>
            <span>{STEPS.length} steps</span>
          </div>
          {im.activities.length > 0 && im.activities.every((a) => a.slot === 'optional') && (
            // 6.5.15, 6.7.19, 7.8.20: IM marks every activity optional. Said once here, not left to the tags.
            <p>
              <b>Optional lesson.</b> IM marks every activity in this lesson optional. Choose the ones that fit your time.
            </p>
          )}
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
                  <span className={p.label}>{stepName(x.key)}</span>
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
              {st.started ? `Resume: ${stepName(STEPS[stepIdx].key)}` : 'Start planning'}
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
    const inActivity = x.key === 'activities' && curIdx > 0;
    const back = () => {
      if (inActivity) goCursor(seq[curIdx - 1]);
      else if (stepIdx === 0) update({ view: 'home' });
      else go(STEPS[stepIdx - 1].key);
    };
    const backLabel = inActivity
      ? curIdx === 1
        ? 'Choose activities'
        : `Activity ${seq[curIdx - 1]}`
      : stepIdx === 0
        ? `${code} Planning overview`
        : `Step ${stepIdx}`;
    return (
      <>
        <div className={s.bar}>
          <button type="button" className={s.backBtn} onClick={back}>
            {Icon.back} {backLabel}
          </button>
          <span />
          <button type="button" className={s.iconbtn} aria-label="Home" onClick={() => update({ view: 'home' })}>
            {Icon.home}
          </button>
        </div>
        <main className={s.main}>
          {saveFailed && (
            <p className={p.saveWarn} role="alert">
              <b>Not saved on this device.</b> This browser isn't storing your work (private browsing, or storage is full). Copy or download your plan from Step 6 before you close this page.
            </p>
          )}
          <header className={s.stephead}>
            {inActivity ? (
              <>
                <span className={s.eyebrow}>
                  Step 4 · Activity {cursor}{chosen.length > 1 ? ` (${curIdx} of ${chosen.length})` : ''}
                </span>
                <div className={s.row} style={{ gap: 8, alignItems: 'baseline' }}>
                  <h2>{actIm(cursor)?.title ?? cursor}</h2>
                  {cursor === cruxId && <span className={cx(s.pill, s.pillCrux)}>Crux</span>}
                </div>
                <p className={s.desc}>
                  You’re practicing “{actIm(cursor)?.title ?? cursor}” — about {PER_ACTIVITY} minutes. You’ll solve the problem, anticipate common errors, launch with three reads, decide how to monitor, wrap up the activity, and practice out loud.
                </p>
                {actPlan(cursor)?.grouping && (
                  <p className={cx(s.muted, s.small)}>{actPlan(cursor)!.grouping}</p>
                )}
                <span className={s.lab} style={{ marginTop: 10 }}>What you’ll do</span>
                <div className={p.previewList}>
                  {ACT_CARDS.map((c, i) => (
                    <span key={c}>
                      {i > 0 && <span> · </span>}
                      <button
                        type="button"
                        className={p.previewItem}
                        onClick={() => document.getElementById(`sec-${cursor}-${c}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                      >
                        {SECTION_TITLE[c]}
                      </button>
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <>
                <span className={s.eyebrow}>
                  Step {stepIdx + 1} · About {minutes(x.key, x.min)} min
                </span>
                <h2>{stepName(x.key)}</h2>
                <p className={s.desc}>{x.blurb}</p>
              </>
            )}
          </header>
          {STEP_VIEWS[x.key]()}
          {x.key !== 'activities' && x.key !== 'record' && <div style={{ marginTop: 16 }}>{flagBox(x.key)}</div>}
        </main>
        <div className={s.act}>{action()}</div>
      </>
    );
};

  const cruxPairs = premoPairs(cruxId);
  /** The teacher's own 4B rows for the crux, so the in-class card has what they planned, not only Premo's. */
  const myCruxPairs = actOf(cruxId)
    .misconceptions.map((r) => ({ error: r.error.trim(), bpq: r.bpq.trim() }))
    .filter((r) => r.error);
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
            {actOf(cruxId).monitor.directionsCfs.trim() ? 'Your criteria for success: ' : 'Criteria for success: '}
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
        {(myCruxPairs.length > 0 || cruxPairs.length > 0) && (
          <div className={s.mv}>
            <span className={s.lab}>Anticipated errors/misconceptions · Back pocket questions</span>
            {myCruxPairs.map((x, i) => (
              <span key={`m${i}`} className={s.mvIf}>
                If: <MathText>{x.error}</MathText>
                {x.bpq && (
                  <>
                    {' '}Ask: <MathText>{q(x.bpq)}</MathText>
                  </>
                )}{' '}
                (yours)
              </span>
            ))}
            {cruxPairs
              .filter((x) => !myCruxPairs.some((m) => norm(m.error) === norm(x.error) || (m.bpq && norm(m.bpq) === norm(x.bpq))))
              .map((x, i) => (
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
            <SheetTop eyebrow={`Activity ${sheetAct.id}${sheetAct.minutes != null ? ` · ${sheetAct.minutes} min` : ''}`} onClose={() => setSheet(null)} />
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
        {sheet === 'crux-task' && crux && (
          <Sheet onClose={() => setSheet(null)}>
            <SheetTop eyebrow={`${crux.id} · ${crux.title}`} onClose={() => setSheet(null)} />
            <IMLines lines={crux.task.filter((l) => !/^\[image:|Attribution:/.test(l))} />
          </Sheet>
        )}
        {sheet === 'wida' && (
          <WidaSheet
            levels={levels}
            onToggle={(l) => {
              // Saved with this plan, and remembered as the class's levels for Collab and new plans.
              const next = (levels.includes(l) ? levels.filter((y) => y !== l) : [...levels, l]).sort();
              update({ levels: next });
              saveClassLevels(next);
            }}
            onClose={() => setSheet(null)}
          />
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
                  // §6.2 reset: the store blanks the plan (and, with accounts, clears the share);
                  // the fresh plan then autosaves as usual.
                  planStore.cleanup(code).catch(() => setSaveFailed(true));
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
