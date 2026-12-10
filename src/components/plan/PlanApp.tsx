'use client';

/**
 * The planning view: DSST's Lesson Intellectual Preparation Protocol (IPP) on a
 * phone, for one Unit 3 lesson. See docs/PLANNING-VIEW-REQUIREMENTS.md.
 *
 *   1 End goal        the lesson's place in the unit, the idea, the arc
 *   2 Language objective   the CLO; the teacher drafts what it sounds like, then compares
 *   3 Cool-down       solve it, check against IM's response and the CLO look-for
 *   4 Activities      the crux is required; the teacher adds any others
 *   5 Rehearse        each chosen activity on its own: math, barriers, responses,
 *                     grouping; at the crux, Three Reads, the frame, and MLR 1 or 2
 *   6 Synthesis       IM's lesson synthesis, planned
 *   7 Carry it        in-class card, the exemplar to post, the coach summary, a saved record
 *
 * It reads the lesson's IM and Premo layers and its plan file; the reviewed prep
 * (/u3/<code>) is a separate view and reads none of the plan.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import type { ImActivity, Moment, U3Lesson } from '@/lib/u3/types';
import type { PlanActivity, PlanLesson, RehearsalCard } from '@/lib/u3/planTypes';
import type { ProficiencyBand, WidaLevel } from '@/lib/eld/types';
import { bandForLevel } from '@/lib/eld/types';
import { HOME_FALLBACK, HOME_FIRST, LEVELS, TIER_WORDS, forTier, levelName, tierOf } from '@/lib/prep/levelTiers';
import { findRoutine, routineTitle } from '@/lib/u3/routines';
import { ImagesCtx, IMLines, MathText, type TableFill } from '@/components/u3/MathText';
import { SECTIONS, sectionOfCard, sectionOfSlot, sectionOfStep, type Section } from '@/lib/sections';
import U3ActivityNotes, { U3RoutineNotes } from '@/components/u3/U3ActivityNotes';
import { ImCredit } from '@/components/u3/U3Notice';
import { VERSION_FULL } from '@/lib/version';
import { Check, Icon, Sheet, SheetTop, cx } from '@/components/prep/parts';
import s from '@/components/prep/prep.module.css';
import p from './plan.module.css';

type View = 'home' | 'step' | 'incl';

/** Bump when the saved shape changes, and add a step to `upgrade` so saved plans carry over. */
const STATE_VERSION = 3;

interface PlanState {
  v: number;
  view: View;
  step: number;
  /** Steps the teacher has explicitly marked done. */
  completed: number[];
  /** Which card Rehearse is on (by position; see cardId). */
  ai: number;
  /** The card Rehearse is on, by id, so adding an activity keeps the teacher on the same card. */
  cardId?: string;
  started: number | null;
  levels: WidaLevel[];
  /** Activities the teacher added; the crux is always in. */
  extra: string[];
  clo: string;
  cool: string;
  synth: string;
  shown: Record<string, boolean>;
  said: Record<string, boolean>;
  ticks: Record<string, boolean>;
  flags: Record<string, boolean>;
  /** What the teacher wrote into blank table cells. */
  cells: Record<string, string>;
  /** R2: what the teacher will say, typed on the Three Reads and release cards, by card id. */
  scripts: Record<string, string>;
  /** R3: the teacher's predictions on the first rehearsal card, before the tool's show. */
  predict: { strategy: string; misconception: string; done: '' | 'submitted' | 'skipped' };
}

const fresh = (): PlanState => ({
  v: STATE_VERSION,
  view: 'home',
  step: 0,
  completed: [],
  ai: 0,
  started: null,
  levels: [],
  extra: [],
  clo: '',
  cool: '',
  synth: '',
  shown: {},
  said: {},
  ticks: {},
  flags: {},
  scripts: {},
  predict: { strategy: '', misconception: '', done: '' },
  cells: {},
});

const STEPS = [
  { key: 'goal', name: 'Understand the end goal', short: 'Goal', min: 2 },
  { key: 'clo', name: 'The language objective', short: 'Language', min: 3 },
  { key: 'cool', name: 'Do the cool-down', short: 'Cool-down', min: 3 },
  { key: 'choose', name: 'Choose what to rehearse', short: 'Choose', min: 1 },
  { key: 'rehearse', name: 'Rehearse', short: 'Rehearse', min: 10 },
  { key: 'synth', name: 'Lesson synthesis', short: 'Synthesis', min: 1 },
  { key: 'carry', name: 'Carry it', short: 'Carry', min: 1 },
] as const;
/** Each activity added beyond the crux adds about this much rehearsal. */
const PER_EXTRA = 4;

/** A move is every card but Do the task; Three Reads and the by-level card count as one. */
const isMove = (c: RehearsalCard) => c.kind !== 'math';
/**
 * An estimate of minutes for Rehearse: about 2 to solve each task, and about 1 for each
 * thing said aloud (each round of Three Reads, each WIDA band on a by-level card). Not a
 * limit: Robert removed the time budget (2026-11-03) until real teachers are timed.
 * Robert set the whole prep to read about 23 min for the crux alone (2026-12-01).
 */
const rehearseMinutes = (cs: RehearsalCard[], bandsPicked: number) =>
  Math.round(
    cs.reduce(
      (n, c) => n + (c.kind === 'math' ? 2 : 1 * (c.kind === 'rounds' ? (c.rounds?.length ?? 1) : c.kind === 'levels' ? bandsPicked : 1)),
      0,
    ),
  );

type Card = { id: string; activityId: string; kind: 'math' | 'launch' | 'release' | 'moment' | 'synthesis'; momentId?: string };

const MOMENT_LABEL: Record<Moment['kind'], string> = {
  'student-thinking': 'Student thinking',
  'im-misconception': 'Common error',
  'routine-breakdown': 'When the routine slips',
  'which-work-first': 'Who shares first',
  'teacher-move': 'Your move',
  language: 'Language',
  'run-routine': 'Run the routine',
};
// DSST's crux routines (requirements D1): MLR 1, 2, 6 and 8.
const D1_ROUTINES = [1, 2, 6, 8];
// For a moment the Premo layer didn't write checks for.
const FALLBACK_CRITERIA = ['Responded to what I saw, not the answer I wanted', 'Left the thinking with the student', 'Asked for the reasoning, not just the number'];
const SYNTH_CRITERIA: Record<PlanLesson['crux']['synthesis']['routine'], string[]> = {
  'MLR2: Collect and Display': ['Called on work in IM’s order', 'Wrote students’ own words where all can see them', 'Asked the question in the language objective’s form'],
  'MLR1: Stronger and Clearer Each Time': ['Had students write a first draft alone', 'Had each partner press for one more detail', 'Had students rewrite using words they heard'],
};

const SLOT = { 'warm-up': 'Warm-up', activity: 'Activity', optional: 'Optional', 'cool-down': 'Cool-down' } as const;

/** Today as "Dec 4, 2026", as the version label writes dates. */
const today = () => new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
/** "WIDA level: 3" or "WIDA levels: 3, 4". */
const levelsLine = (ls: readonly number[]) => (ls.length === 1 ? `WIDA level: ${ls[0]}` : `WIDA levels: ${ls.length ? ls.join(', ') : 'not set'}`);
/** "a, b and c": no serial comma, as the lesson content writes lists. */
const listOf = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
/** A say-line in curly double quotes; quotes inside it become single, so they never double up. */
const q = (t: string) => `“${t.replace(/^[“"]|[”"]$/g, '').replace(/“/g, '‘').replace(/”/g, '’')}”`;
/** Quoted terms in a sentence, punctuation inside the closing quotes: “a,” “b” and “c”. */
const quotedList = (xs: string[]) =>
  xs.length < 2 ? xs.map((x) => `“${x}”`).join('') : `${xs.slice(0, -1).map((x) => `“${x},”`).join(' ').replace(/,”$/, '”')} and “${xs[xs.length - 1]}”`;
/** Home language, by tier: levelTiers' house sentences. */
const HOME: Record<'lower' | 'higher', string> = { lower: HOME_FIRST, higher: HOME_FALLBACK };
const levelChip = (l: WidaLevel) => `Level ${levelName(l).replace(/^\d+ · /, `${l} · `)}`;

/** Browser storage for one lesson's plan. Missing storage just means no resume. */
/**
 * A plan saved by an earlier version, brought up to this one so teachers keep their work.
 * v2 (v1.1.0, live from Nov 16) had no explicit step completion, scripts or predictions:
 * the steps before the saved one count as done, and a teacher already rehearsing isn't sent
 * back to predict first. Anything older, or unreadable, starts fresh.
 */
function upgrade(saved: Record<string, unknown> | null): PlanState | null {
  if (!saved || typeof saved !== 'object') return null;
  if (saved.v === STATE_VERSION) return { ...fresh(), ...(saved as Partial<PlanState>) };
  if (saved.v === 2) {
    const step = typeof saved.step === 'number' ? saved.step : 0;
    const said = (saved.said ?? {}) as Record<string, boolean>;
    const rehearsing = step >= 4 || Object.values(said).some(Boolean);
    return {
      ...fresh(),
      ...(saved as Partial<PlanState>),
      v: STATE_VERSION,
      completed: Array.from({ length: Math.max(0, step) }, (_, i) => i),
      scripts: {},
      predict: { strategy: '', misconception: '', done: rehearsing ? 'skipped' : '' },
    };
  }
  return null;
}

function usePlanState(key: string) {
  const storageKey = `dsst-plan:${key}`;
  const [st, setSt] = useState<PlanState>(() => {
    try {
      const x = upgrade(JSON.parse(localStorage.getItem(storageKey) ?? 'null'));
      if (x) return { ...x, step: Math.min(Math.max(0, x.step), STEPS.length - 1) };
    } catch {
      /* no storage */
    }
    return fresh();
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(st));
    } catch {
      /* no storage */
    }
  }, [st, storageKey]);
  const update = useCallback((patch: Partial<PlanState> | ((x: PlanState) => Partial<PlanState>)) => {
    setSt((x) => ({ ...x, ...(typeof patch === 'function' ? patch(x) : patch) }));
  }, []);
  const reset = useCallback(() => setSt(fresh()), []);
  return { st, update, reset };
}

interface CtxValue {
  st: PlanState;
  toggle: (field: 'shown' | 'said' | 'ticks' | 'flags', k: string) => void;
  setSheet: (x: string | null) => void;
  premo: U3Lesson['premo'];
  plan: PlanLesson;
  levels: WidaLevel[];
}
const Ctx = createContext<CtxValue>(null as unknown as CtxValue);

function Reveal({ k, label, children }: { k: string; label: string; children: ReactNode }) {
  const { st, toggle } = useContext(Ctx);
  return st.shown[k] ? (
      <div className={cx(s.stack, s.reveal)}>{children}</div>
    ) : (
      <button type="button" className={cx(s.btn, s.sm)} style={{ justifySelf: 'start' }} onClick={() => toggle('shown', k)}>
        {label}
      </button>
    );
}

function RoutineChip({ name }: { name: string }) {
  const { setSheet } = useContext(Ctx);
  return findRoutine(name) ? (
      <button type="button" className={cx(s.pill, s.pillAct, s.pillBtn)} onClick={() => setSheet(`rt:${name}`)}>
        {routineTitle(name)} ⓘ
      </button>
    ) : (
      <span className={cx(s.pill, s.pillAct)}>{name}</span>
    );
}

/** The frame at the crux, for each level picked, under the level-tier rule. */
function Frames() {
  const { premo, plan, levels } = useContext(Ctx);
    const shownLevels = levels.length ? levels : null;
    const rows = shownLevels
      ? shownLevels.map((l) => ({ key: `L${l}`, label: `Level ${l}`, band: bandForLevel(l), tier: tierOf(l) as 'lower' | 'higher' | null, level: l }))
      : (['emerging', 'developing', 'expanding'] as const).map((b, i) => ({ key: b, label: `Levels ${i * 2 + 1}–${i * 2 + 2}`, band: b, tier: null, level: null }));
    return (
      <div className={s.prof}>
        {rows.map((r) => {
          const x = plan.crux.release.byBand?.[r.band] ?? premo.cruxLanguage.byBand[r.band];
          return (
            <div key={r.key} className={s.pc}>
              <span className={cx(s.lv, p.secLab, p.sec_language)}>{r.label}</span>
              {(x.frame || ('supports' in x && x.supports?.length)) && (
                <>
                  {r.tier && <span className={cx(s.muted, s.small)}>{TIER_WORDS[r.tier].frame}:</span>}
                  <SupportList x={x} />
                </>
              )}
              {r.tier !== 'lower' && x.stretch && (
                <span className={s.small}>
                  <b>At Level {r.level ?? (r.band === 'emerging' ? 2 : r.band === 'developing' ? 4 : 6)}, also:</b> <MathText>{x.stretch}</MathText>
                </span>
              )}
              {'nonverbal' in x && x.nonverbal && (
                <span className={s.small}>
                  <b>{r.tier === 'higher' ? TIER_WORDS.higher.nonverbal : r.tier === 'lower' ? TIER_WORDS.lower.nonverbal : 'Without words'}:</b> <MathText>{x.nonverbal}</MathText>
                </span>
              )}
              <span className={cx(s.muted, s.small)}>{r.tier ? HOME[r.tier] : HOME.lower}</span>
              {r.tier && <span className={cx(s.muted, s.small)}>{TIER_WORDS[r.tier].partner}</span>}
            </div>
          );
        })}
      </div>
    );
  }

/**
 * A board line with its math words in bold rather than quotation marks (Elena, Dec 1): on a
 * student-facing board, quotation marks read as quoted speech. “per,” → **per**,
 */
function BoardLine({ text }: { text: string }) {
  const parts = text.split(/“([^”]+?)([.,]?)”/g);
  return (
    <>
      {parts.map((x, i) =>
        i % 3 === 1 ? (
          <b key={i}>{x}</b>
        ) : (
          <span key={i}>{x}</span>
        ),
      )}
    </>
  );
}

/** R11: a section's label in its one color (src/lib/sections.ts). */
function SecTag({ sec }: { sec: Section | null }) {
  return sec ? <span className={cx(p.sec, p[`sec_${sec}`])}>{SECTIONS[sec]}</span> : null;
}
const secCls = (sec: Section | null) => (sec ? cx(p.secCard, p[`sec_${sec}`]) : undefined);

const BANDS = ['emerging', 'developing', 'expanding'] as const;
const BAND_LEVELS: Record<ProficiencyBand, string> = { emerging: 'Levels 1–2', developing: 'Levels 3–4', expanding: 'Levels 5–6' };

/**
 * A band's language supports (DSST language spec, docs/language-spec.md §2, §11): portable patterns,
 * the entry support first, and a word bank of connecting language where the band has one.
 */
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

/**
 * The CLO as it goes on the board (spec §10): Content and Language lines, no sentence prescribed.
 * The supports sit under it, labeled by level (R6), for the levels picked or all three bands.
 */
function BoardCLO({ plan, levels, big }: { plan: PlanLesson; levels?: WidaLevel[]; big?: { line: string; frame: string } }) {
  const bands = levels?.length ? BANDS.filter((b) => levels.some((l) => bandForLevel(l) === b)) : [...BANDS];
  return (
    <div className={s.stack}>
      <p className={cx(s.goal, big?.line)} style={{ margin: 0 }}>
        <span className={s.lab}>Content </span>
        <BoardLine text={plan.clo.board.content} />
      </p>
      <p className={cx(s.goal, big?.line)} style={{ margin: 0 }}>
        <span className={s.lab}>Language </span>
        <BoardLine text={plan.clo.board.language} />
      </p>
      <span className={s.lab}>Language supports</span>
      {bands.map((b) => (
        <div key={b} className={s.stack} style={{ gap: 4 }}>
          <span className={cx(s.lv, p.secLab, p.sec_language)}>{BAND_LEVELS[b]}</span>
          <SupportList x={plan.crux.release.byBand[b]} big={big?.frame} />
        </div>
      ))}
    </div>
  );
}

/** A card's description line that just repeats IM's task (numbered or not) isn't shown twice. */
const normLine = (s: string) => s.replace(/^\s*(?:\d+|[a-z])[.)]\s*/i, '').replace(/\s+/g, ' ').trim().toLowerCase();
const inTask = (task: string[], line: string) => {
  const l = normLine(line);
  return l.length > 0 && task.some((t) => { const x = normLine(t); return x === l || (l.length > 20 && (x.includes(l) || l.includes(x) && x.length > 20)); });
};

export default function PlanApp({ lesson, plan }: { lesson: U3Lesson; plan: PlanLesson }) {
  const { im, premo } = lesson;
  const { st, update, reset } = usePlanState(im.code);
  const [sheet, setSheet] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const cruxId = premo.crux;
  const actIm = (id: string) => im.activities.find((a) => a.id === id);
  const actPlan = (id: string) => plan.activities.find((a) => a.id === id);
  const moment = (id: string) => premo.moments.find((m) => m.id === id);
  const chosen = useMemo(
    () => im.activities.filter((a) => a.id === cruxId || st.extra.includes(a.id)).map((a) => a.id),
    [im.activities, cruxId, st.extra],
  );
  // How many WIDA bands a by-level card rehearses: the bands of the levels picked, or all three.
  const nBands = new Set(st.levels.map((l) => bandForLevel(l))).size || 3;
  const minutes = (k: (typeof STEPS)[number]['key'], min: number) =>
    k === 'rehearse'
      ? plan.rehearsal
        ? rehearseMinutes((plan.rehearsal ?? []).filter((c) => chosen.includes(c.activityId)), nBands)
        : min + PER_EXTRA * (chosen.length - 1)
      : min;
  const total = STEPS.reduce((n, x) => n + minutes(x.key, x.min), 0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSheet(null);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  // A revealed answer opens below the fold on a phone: bring it into view when it opens.
  const shownBefore = useRef({ clo: !!st.shown.clo, cool: !!st.shown.cool });
  useEffect(() => {
    for (const k of ['clo', 'cool'] as const) {
      if (st.shown[k] && !shownBefore.current[k]) document.querySelector(`[data-reveal="${k}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      shownBefore.current[k] = !!st.shown[k];
    }
  }, [st.shown.clo, st.shown.cool]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const go = (i: number) => {
    // The card position is kept, so Resume and Back return to the card the teacher left.
    update({ view: 'step', step: i });
    window.scrollTo(0, 0);
  };
  const toggle = (field: 'shown' | 'said' | 'ticks' | 'flags', k: string) => update((x) => ({ [field]: { ...x[field], [k]: !x[field][k] } }));
  const levels = st.levels;
  const fill = (key: string, answers?: string[] | null, check?: boolean): TableFill => ({
    key,
    answers,
    check,
    values: st.cells,
    onChange: (cell, value) => update((x) => ({ cells: { ...x.cells, [cell]: value } })),
  });
  const filled = (key: string) => Object.entries(st.cells).some(([k, v]) => k.startsWith(`${key}:`) && v.trim());
  const crux = actIm(cruxId)!;

  // --------------------------------------------------------------- steps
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
          <summary>IM’s lesson narrative and goals</summary>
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
          <span className={p.arcSub}>This lesson has {im.activities.length} activities. Tap any for IM’s full notes. The crux is the one you’ll rehearse.</span>
        </div>
        <ol className={s.tl}>
          {im.activities.map((a) => (
            <li key={a.id} className={cx(a.id === cruxId && s.tlCrux)}>
              <span className={s.tlTime}>{a.minutes} min</span>
              <div className={p.actBlock}>
                <div className={p.actInfo}>
                  <span className={p.actTitle}>{a.id} · {a.title}</span>
                  {a.id === cruxId ? <span className={cx(s.pill, s.pillCrux)}>Crux</span> : sectionOfSlot(a.slot) ? <SecTag sec={sectionOfSlot(a.slot)} /> : <span className={s.pill}>{SLOT[a.slot]}</span>}
                </div>
                {premo.watchFor[a.id] && (
                  <p className={s.tlWatch}>
                    <MathText>{premo.watchFor[a.id]}</MathText>
                  </p>
                )}
                <button type="button" className={p.actLink} onClick={() => setSheet(`act:${a.id}`)}>
                  View IM&rsquo;s notes
                </button>
              </div>
            </li>
          ))}
        </ol>
        
      </section>
    </div>
  );

  const stepClo = () => (
    <div className={s.stackLg}>
      <section className={cx(s.card, s.stack)}>
        <span className={s.eyebrow}>Language objective</span>
        <BoardCLO plan={plan} levels={levels} />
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
        {plan.clo.noticing && (
          <details className={s.more}>
            <summary>A noticing prompt</summary>
            <p className={s.small}>
              <MathText>{plan.clo.noticing}</MathText>
            </p>
          </details>
        )}
        <span className={cx(s.muted, s.small)}>
          From IM’s goal: <MathText>{plan.clo.imGoal}</MathText>
          {plan.clo.progressionNote && <> {plan.clo.progressionNote}</>}
        </span>
      </section>
      <div className={s.stack}>
        <label htmlFor="plan-clo" className={s.prompt} style={{ fontSize: 20 }}>
          At the crux, what does a strong student sentence sound like?
        </label>
        {/* The crux was on the last page; bring its task and IM's notes back without leaving this one. */}
        <div className={s.row}>
          <span className={cx(s.pill, s.pillCrux)}>
            {crux.id} {crux.title}
          </span>
          <button type="button" className={cx(s.pill, s.pillBtn)} onClick={() => setSheet(`act:${cruxId}`)}>
            IM’s notes ⓘ
          </button>
        </div>
        <details className={s.more}>
          <summary>The crux task</summary>
          <IMLines lines={crux.task} />
        </details>
        <textarea
          id="plan-clo"
          value={st.clo}
          placeholder="Write it the way a strong student would say it…"
          onChange={(e) => update({ clo: e.target.value })}
        />
      </div>
      {st.shown.clo && (
        <section className={cx(s.stack, s.reveal)} data-reveal="clo">
          <div className={s.flat}>
            <span className={s.lab}>A strong sentence</span>
            <p className={p.say}>
              <MathText>{q(plan.clo.exemplar)}</MathText>
            </p>
          </div>
          <h3>Does yours…</h3>
          <div className={s.checks}>
            <Check on={!!st.ticks['clo#form']} onClick={() => toggle('ticks', 'clo#form')}>
              Show the relationship, not just the answer
            </Check>
            <Check on={!!st.ticks['clo#terms']} onClick={() => toggle('ticks', 'clo#terms')}>
              Use {quotedList(plan.clo.precise)} precisely
            </Check>
            <Check on={!!st.ticks['clo#nums']} onClick={() => toggle('ticks', 'clo#nums')}>
              Say it with the task’s own numbers
            </Check>
          </div>
        </section>
      )}
    </div>
  );

  const stepCool = () => (
    <div className={s.stackLg}>
      {(im.coolDown.task ?? []).length ? (
        <section className={cx(s.card, s.stack)}>
          <span className={s.eyebrow}>Cool-down · {im.coolDown.title}</span>
          <IMLines lines={im.coolDown.task} fill={fill('cool', im.coolDown.response, !!st.shown.cool)} />
          <p className={cx(s.muted, s.small)}>
            {(im.coolDown.task ?? []).some((l) => l.includes('|')) ? 'Fill in the table or diagram, write your reasoning, then say it out loud.' : 'Write your answer and reasoning, then say it out loud.'}
          </p>
        </section>
      ) : (
        // A project lesson (6.3.17) has no cool-down in IM: check the end goal against the lesson's closing check instead.
        <section className={cx(s.card, s.stack)}>
          <span className={s.eyebrow}>No cool-down in IM for this lesson</span>
          <p>Instead, write what a strong student would say at the lesson’s closing check. What to look for:</p>
          <p className={s.say}>
            <MathText>{plan.clo.lookFor}</MathText>
          </p>
        </section>
      )}
      <label htmlFor="plan-cool" className={s.lab}>
        Your answer, as a strong student
      </label>
      <textarea id="plan-cool" value={st.cool} placeholder="Your reasoning…" onChange={(e) => update({ cool: e.target.value })} />
      {st.shown.cool && (
        <section className={cx(s.stack, s.reveal)} data-reveal="cool">
          {(im.coolDown.response ?? []).length > 0 && (
            <div className={s.flat}>
              <span className={s.lab}>IM’s response</span>
              <IMLines lines={im.coolDown.response} />
            </div>
          )}
          <h3>Would your answer show these?</h3>
          <div className={s.checks}>
            {[...im.targets, ...((im.coolDown.task ?? []).length ? [plan.clo.lookFor] : [])].map((t, i) => (
              <Check key={i} on={!!st.ticks[`cool#${i}`]} onClick={() => toggle('ticks', `cool#${i}`)}>
                <MathText>{t}</MathText>
              </Check>
            ))}
          </div>
        </section>
      )}
    </div>
  );

  const stepChoose = () => (
    <div className={s.stack}>
      <p className={cx(s.muted, s.small)}>Pick what you’ll rehearse tonight. You still teach every activity in class.</p>
      {im.activities.map((a) => {
        const isCrux = a.id === cruxId;
        const on = isCrux || st.extra.includes(a.id);
        return (
          <button
            key={a.id}
            type="button"
            className={cx(s.toggle)}
            aria-pressed={on}
            aria-disabled={isCrux || undefined}
            onClick={() => !isCrux && update((x) => ({ extra: x.extra.includes(a.id) ? x.extra.filter((y) => y !== a.id) : [...x.extra, a.id] }))}
          >
            <span className={s.stack} style={{ gap: 2 }}>
              <b>
                {a.id} · {a.title}
              </b>
              <span className={cx(s.muted, s.small)}>
                {isCrux && a.slot === 'optional' ? 'Optional in IM (the whole lesson is)' : SLOT[a.slot]} · {a.minutes} min in class
                {plan.rehearsal && (() => {
                  const cs = plan.rehearsal.filter((c) => c.activityId === a.id);
                  const mv = cs.filter(isMove).length;
                  // What adding it changes, so the per-activity minutes add up to the total.
                  const base = plan.rehearsal.filter((c) => chosen.includes(c.activityId) && c.activityId !== a.id);
                  const add = rehearseMinutes([...base, ...cs], nBands) - rehearseMinutes(base, nBands);
                  return ` · ${isCrux ? '' : '+'}${mv} ${mv === 1 ? 'move' : 'moves'}, ${isCrux ? '' : '+'}${isCrux ? rehearseMinutes(cs, nBands) : add} min to rehearse`;
                })()}
                {isCrux && (
                  <>
                    {' · '}
                    <span className={p.required}>Crux · required</span>
                  </>
                )}
              </span>
            </span>
            <span className={s.sw} aria-hidden="true" />
          </button>
        );
      })}
      <p className={cx(s.muted, s.small)}>
        {plan.rehearsal
          ? `Rehearse tonight: ${deck.filter(isMove).length} moves to say out loud, about ${rehearseMinutes(deck, nBands)} min (an estimate). The warm-up is never required.`
          : `Each activity you add is about ${PER_EXTRA} more minutes. The warm-up is never required.`}
      </p>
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
      {cutsList()}
    </div>
  );

  const cutsList = () =>
    plan.cuts.length > 0 && (
      <details className={s.acc}>
        <summary>
          <b>If you run short</b>
          <span className={cx(s.muted, s.small)}>What can go, and what each cut protects</span>
        </summary>
        <div className={s.accIn}>
          <ul className={s.clean}>
            {plan.cuts.map((c, i) => (
              <li key={i}>
                <b>{c.activityId} ·</b> <MathText>{c.note}</MathText>
              </li>
            ))}
          </ul>
        </div>
      </details>
    );

  // --------------------------------------------------------------- rehearse
  // One card at a time, the way the reviewed prep rehearses: what you see, say your
  // move aloud, check it, then the model wording. The cards follow the lesson as it
  // runs, for the activities the teacher chose: each starts with doing the math; the
  // crux adds the launch, the release and the synthesis around its moments.
  const cards = useMemo(() => {
    const out: Card[] = [];
    for (const id of chosen) {
      const a = actIm(id);
      const pa = actPlan(id);
      if (!a || !pa) continue;
      const isCrux = id === cruxId;
      out.push({ id: `math:${id}`, activityId: id, kind: 'math' });
      if (isCrux) out.push({ id: `launch:${id}`, activityId: id, kind: 'launch' }, { id: `release:${id}`, activityId: id, kind: 'release' });
      for (const mid of pa.momentIds) if (moment(mid)) out.push({ id: mid, activityId: id, kind: 'moment', momentId: mid });
      if (isCrux) out.push({ id: `synth:${id}`, activityId: id, kind: 'synthesis' });
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chosen.join(','), plan, premo]);

  const cardView = (c: Card) => {
    const a = actIm(c.activityId)!;
    const pa = actPlan(c.activityId)!;
    const m = c.momentId ? moment(c.momentId) : undefined;
    const isCrux = c.activityId === cruxId;
    const synthRoutine = plan.crux.synthesis.routine;
    const spec: { label: string; routine?: string; see: ReactNode; seeAs?: 'task'; prompt: string; criteria: string[]; model: ReactNode } =
      c.kind === 'math'
        ? {
            label: 'Do the math',
            // Photos show only as alt text and credit here; IM's notes keep them.
            see: <IMLines lines={a.task} fill={fill(`task:${a.id}`, a.response, !!st.said[`math:${a.id}`])} />,
            seeAs: 'task',
            prompt: 'Solve it the way a strong student would. Then say where you think students will get stuck.',
            criteria: ['Solved the task myself', 'Named one place students will get stuck', 'Know what I’ll listen for while they work'],
            model: (
              <>
                <div className={s.flat}>
                  <span className={s.lab}>Ways students will solve it</span>
                  <ul className={s.clean}>
                    {pa.strategies.map((x, i) => (
                      <li key={i}>
                        <MathText>{x}</MathText>
                      </li>
                    ))}
                  </ul>
                  {a.response && (
                    <details className={s.more}>
                      <summary>IM’s response</summary>
                      <IMLines lines={a.response} />
                    </details>
                  )}
                </div>
                {pa.barriers.length > 0 && (
                  <div className={s.avoid}>
                    <span className={s.lab}>Barriers · what can block the language objective</span>
                    <ul className={s.clean}>
                      {pa.barriers.map((x, i) => (
                        <li key={i}>
                          <MathText>{x}</MathText>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className={s.avoid}>
                  <span className={s.lab}>Misconceptions</span>
                  <ul className={s.clean}>
                    {pa.misconceptions.map((x, i) => (
                      <li key={i}>
                        <MathText>{x}</MathText>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className={s.respond}>
                  <span className={s.lab}>Back-pocket questions · ask if they’re stuck</span>
                  <ul className={s.clean}>
                    {pa.backPocket.map((x, i) => (
                      <li key={i}>
                        <MathText>{q(x)}</MathText>
                      </li>
                    ))}
                  </ul>
                </div>
                <span className={s.small}>
                  <b>How students work:</b> <MathText>{pa.grouping}</MathText>
                </span>
                <span className={s.small}>
                  <b>Monitor:</b> <MathText>{pa.monitor}</MathText>
                </span>
              </>
            ),
          }
        : c.kind === 'launch'
          ? {
              label: 'Launch',
              routine: 'MLR6: Three Reads',
              see: 'The task is up with its questions covered. Students are waiting to start.',
              prompt: 'Run Three Reads out loud: read the task three times, each time for something different.',
              criteria: ['Read 1: the situation, with no numbers', 'Read 2: the quantities, with their units', 'Read 3: the question, without solving it'],
              model: (
                <>
                  {plan.crux.threeReads.map((r, i) => (
                    <div key={i} className={s.respond}>
                      <span className={s.lab}>
                        Read {i + 1} · {r.focus}
                      </span>
                      <p style={{ fontWeight: 600 }}>
                        <MathText>{q(r.say)}</MathText>
                      </p>
                      <span className={cx(s.muted, s.small)}>
                        <b>Listen for:</b> <MathText>{r.listenFor}</MathText>
                      </span>
                    </div>
                  ))}
                </>
              ),
            }
          : c.kind === 'release'
            ? {
                label: 'Release · Work time',
                routine: 'MLR8: Discussion Supports',
                see: 'Three Reads are done. Students are about to start work.',
                prompt: 'Send them to work: say the language they must use, and give the frame (a sentence starter with blanks).',
                criteria: ['Named the language they must use', 'Offered the frame the way my students’ levels need it', 'Set up a moment for them to say it to a partner'],
                model: (
                  <>
                    <div className={s.respond}>
                      <span className={s.lab}>Say</span>
                      <p style={{ fontWeight: 600 }}>
                        <MathText>{q(plan.crux.release.say)}</MathText>
                      </p>
                      <span className={s.small}>
                        <b>Success criteria:</b> <MathText>{plan.crux.release.successCriteria}</MathText>
                      </span>
                    </div>
                    <span className={s.lab}>Language supports · by level</span>
                    <Frames />
                    <div className={s.flat}>
                      <span className={s.lab}>Talk practice</span>
                      <ul className={s.clean}>
                        {plan.crux.release.talkMoments.map((x, i) => (
                          <li key={i}>
                            <MathText>{x}</MathText>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </>
                ),
              }
            : c.kind === 'synthesis'
              ? {
                  label: 'Activity synthesis',
                  routine: synthRoutine,
                  see: 'Quiet think time and partner work are over. Pairs have answers and are ready to share.',
                  prompt: `Close the activity with ${routineTitle(synthRoutine)}: who shares, what students say, and your question.`,
                  criteria: SYNTH_CRITERIA[synthRoutine],
                  model: (
                    <>
                      <div className={s.flat}>
                        <span className={s.lab}>Run it</span>
                        <ol className={s.clean} style={{ listStyle: 'decimal' }}>
                          {plan.crux.synthesis.steps.map((x, i) => (
                            <li key={i}>
                              <MathText>{x}</MathText>
                            </li>
                          ))}
                        </ol>
                      </div>
                      <div className={s.respond}>
                        <span className={s.lab}>Ask</span>
                        <p style={{ fontWeight: 600 }}>
                          <MathText>{q(plan.crux.synthesis.prompt)}</MathText>
                        </p>
                        <span className={cx(s.muted, s.small)}>
                          <b>Sounds like:</b> <MathText>{q(plan.crux.synthesis.sounds)}</MathText>
                        </span>
                      </div>
                    </>
                  ),
                }
              : {
                  label: m ? MOMENT_LABEL[m.kind] : '',
                  // Only the crux routines DSST chose (D1) get a chip; a moment tagged with another routine shows none.
                  routine: m?.routine && D1_ROUTINES.includes(findRoutine(m.routine)?.mlr ?? 0) ? m.routine : undefined,
                  see: <MathText>{m?.see ?? ''}</MathText>,
                  prompt: 'What do you do or say next?',
                  criteria: m?.criteria?.length ? m.criteria : (pa.momentCriteria?.[m?.id ?? ''] ?? FALLBACK_CRITERIA),
                  model: m ? (
                    <>
                      <div className={s.flat}>
                        <span className={s.lab}>What’s going on</span>
                        <MathText>{m.means}</MathText>
                      </div>
                      {m.byBand ? (
                        <>
                          <span className={s.lab}>Respond · by level</span>
                          <div className={s.prof}>
                            {(levels.length ? levels : ([1, 3, 5] as WidaLevel[])).map((l) => (
                              <div key={l} className={s.pc}>
                                <span className={s.lv}>{levels.length ? `Level ${l}` : `Levels ${l}–${l + 1}`}</span>
                                <b>
                                  <MathText>{q(m.byBand![bandForLevel(l)].say)}</MathText>
                                </b>
                                {levels.length > 0 && tierOf(l) === 'higher' && (
                                  <span className={cx(s.muted, s.small)}>Ask first. {TIER_WORDS.higher.frame}.</span>
                                )}
                                {m.byBand![bandForLevel(l)].nonverbal && (
                                  <span className={s.small}>
                                    <b>{levels.length ? TIER_WORDS[tierOf(l)].nonverbal : 'Without words'}:</b> <MathText>{m.byBand![bandForLevel(l)].nonverbal!}</MathText>
                                  </span>
                                )}
                                {m.byBand![bandForLevel(l)].move && (
                                  <details className={s.more}>
                                    <summary>The full move</summary>
                                    <span className={s.small}>
                                      <MathText>{levels.length ? forTier(m.byBand![bandForLevel(l)].move, tierOf(l)) : m.byBand![bandForLevel(l)].move}</MathText>
                                    </span>
                                  </details>
                                )}
                              </div>
                            ))}
                          </div>
                        </>
                      ) : (
                        m.say && (
                          <div className={s.respond}>
                            <span className={s.lab}>Respond</span>
                            <p style={{ fontWeight: 600 }}>
                              <MathText>{q(m.say)}</MathText>
                            </p>
                          </div>
                        )
                      )}
                      <div className={s.avoid}>
                        <span className={s.lab}>Avoid</span>
                        <p>
                          <MathText>{m.dont}</MathText>
                        </p>
                      </div>
                    </>
                  ) : null,
                };
    const said = !!st.said[c.id];
    const lang = c.kind === 'launch' || c.kind === 'release' || c.kind === 'synthesis' || m?.kind === 'language';
    const sec = sectionOfCard({ kind: c.kind === 'launch' ? 'rounds' : c.kind === 'moment' ? 'moment' : c.kind }, a.slot, m?.kind);
    return (
      <article className={cx(s.scard, isCrux && s.scardCrux, secCls(sec))}>
        <div className={s.row}>
          <span className={s.pill}>
            {a.id} {a.title}
          </span>
          <span className={s.pill}>{spec.label}</span>
          {isCrux && <span className={cx(s.pill, s.pillCrux)}>Crux</span>}
          {lang && <span className={cx(s.pill, p.langPill)}>Language</span>}
          {spec.routine && <RoutineChip name={spec.routine} />}
        </div>
        <div className={s.stack} style={{ gap: 8 }}>
          <span className={s.lab}>{spec.seeAs === 'task' ? 'The task students get' : 'You see'}</span>
          <div className={spec.seeAs === 'task' ? s.flat : s.notice}>{spec.see}</div>
        </div>
        <div aria-live="polite">
        {!said ? (
          <div className={s.sayit}>
            {Icon.speak}
            <b>Say your move out loud.</b>
            {spec.prompt}
          </div>
        ) : (
          <div className={cx(s.stack, s.reveal)}>
            <div>
              <span className={s.lab}>Check what you said</span>
              <div className={s.checks}>
                {spec.criteria.map((t, j) => (
                  <Check key={j} on={!!st.ticks[`${c.id}#${j}`]} onClick={() => toggle('ticks', `${c.id}#${j}`)}>
                    {t}
                  </Check>
                ))}
              </div>
            </div>
            {st.shown[`model:${c.id}`] ? (
              <div className={cx(s.stack, s.reveal)}>{spec.model}</div>
            ) : (
              <button type="button" className={cx(s.btn, s.sm)} style={{ justifySelf: 'start' }} onClick={() => toggle('shown', `model:${c.id}`)}>
                Show model wording
              </button>
            )}
            <button type="button" className={s.flagbtn} aria-pressed={!!st.flags[c.id]} onClick={() => toggle('flags', c.id)}>
              {Icon.flag}
              {st.flags[c.id] ? 'Marked as hard' : 'Mark as hard'}
            </button>
          </div>
        )}
        </div>
      </article>
    );
  };

  // --------------------------------------------------------------- rehearsal cards (docs/REHEARSAL-CARD-SPEC.md)
  // A lesson whose plan has `rehearsal` uses these: each card shows where we are, what's in
  // front of the teacher, one question and the aim, so nothing depends on recalling the crux.
  const deck = useMemo(
    () => (plan.rehearsal ?? []).filter((c) => chosen.includes(c.activityId)).sort((x, y) => chosen.indexOf(x.activityId) - chosen.indexOf(y.activityId)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [chosen.join(','), plan],
  );
  /** The bands to rehearse on a by-level card: the levels picked, lowest first, or all three. */
  const bandsToRehearse = (): ProficiencyBand[] => {
    const picked = (['emerging', 'developing', 'expanding'] as const).filter((b) => levels.some((l) => bandForLevel(l) === b));
    return picked.length ? picked : ['emerging', 'developing', 'expanding'];
  };
  const BAND_NUMS: Record<ProficiencyBand, string> = { emerging: '1–2', developing: '3–4', expanding: '5–6' };
  /** "WIDA level 4" for the levels picked in a band, or the band's range when none are. */
  const bandName = (b: ProficiencyBand) => {
    const ls = levels.filter((l) => bandForLevel(l) === b);
    return ls.length ? `${ls.length > 1 ? 'Levels' : 'Level'} ${ls.join(' and ')}` : `Levels ${BAND_NUMS[b]}`;
  };
  /** How many short rounds a card has (1 for most). */
  const roundsOf = (c: RehearsalCard) => (c.kind === 'rounds' ? (c.rounds?.length ?? 1) : c.kind === 'levels' ? bandsToRehearse().length : 1);
  /** A round's saved key: by band on a by-level card, so changing the levels picked never misfiles a round. */
  const roundKey = (c: RehearsalCard, r: number) => (c.kind === 'levels' ? `${c.id}#${bandsToRehearse()[r]}` : `${c.id}#r${r}`);
  const roundDone = (c: RehearsalCard, r: number) => !!st.said[roundKey(c, r)];
  /** The tier for a band: set by the lowest level picked in it (so the lower level leads). */
  const tierForBand = (b: ProficiencyBand): 'lower' | 'higher' | null => {
    const ls = levels.filter((l) => bandForLevel(l) === b);
    return ls.length ? tierOf(Math.min(...ls) as WidaLevel) : null;
  };
  /** The level a band's stretch belongs to: the higher level picked, or the band's higher level. */
  const stretchLevel = (b: ProficiencyBand) => levels.filter((l) => bandForLevel(l) === b && tierOf(l) === 'higher')[0] ?? ({ emerging: 2, developing: 4, expanding: 6 } as const)[b];

  const cardDone = (c: RehearsalCard) => Array.from({ length: roundsOf(c) }, (_, r) => roundDone(c, r)).every(Boolean);

  const GLOSSARY: Record<string, string> = {
    Crux: 'The activity the lesson turns on. You rehearse it in full.',
    Language: 'This card is about how students say it, not only the answer.',
  };
  const Term = ({ term, className }: { term: string; className?: string }) => (
    <button
      type="button"
      className={cx(s.pill, s.pillBtn, className)}
      onClick={() => toggle('shown', `gl:${term}`)}
      aria-expanded={!!st.shown[`gl:${term}`]}
      aria-controls={st.shown[`gl:${term}`] ? `gl-${term}` : undefined}
      aria-label={`${term}: what this means`}
    >
      {term}
    </button>
  );

  /** The folded guidance, in the rule's order. */
  const folded = (c: RehearsalCard, m: Moment | undefined) => {
    const pa = actPlan(c.activityId);
    // On a decision card the moment's means usually repeats Why, so only its own goingOn shows.
    const goingOn = c.goingOn ?? (c.type === 'student' || c.type === 'language' ? m?.means : undefined);
    const parts: { title: string; lines: string[] }[] = [
      ...(goingOn ? [{ title: 'What’s going on', lines: [goingOn] }] : []),
      ...(c.ifNot ? [{ title: 'If it doesn’t work', lines: [q(c.ifNot)] }] : []),
      ...(c.why ? [{ title: 'Why', lines: [c.why] }] : []),
      ...(c.runIt?.length ? [{ title: 'Run it', lines: c.runIt }] : []),
      ...(c.type === 'task' && pa
        ? [
            { title: 'Where they get stuck', lines: [...pa.misconceptions, ...pa.barriers] },
            { title: 'Ask if they’re stuck', lines: pa.backPocket.map(q) },
          ]
        : []),
    ];
    return parts.map((x) => (
      <details key={x.title} className={s.more}>
        <summary>{x.title}</summary>
        <ul className={s.clean}>
          {x.lines.map((l, j) => (
            <li key={j}>
              <MathText>{l}</MathText>
            </li>
          ))}
        </ul>
      </details>
    ));
  };

  const deckView = (c: RehearsalCard) => {
    const a = actIm(c.activityId)!;
    const isCrux = c.activityId === cruxId;
    const m = c.momentId ? moment(c.momentId) : undefined;
    const skipped = c.ifSkipped && !chosen.includes(c.ifSkipped.activityId) ? c.ifSkipped : null;
    const where = c.whereIfChosen && chosen.includes(c.whereIfChosen.activityId) ? c.whereIfChosen.where : c.where;
    const show = skipped?.show ?? c.show;
    const say = skipped?.say ?? c.say;
    const checks = skipped?.checks ?? c.checks;
    const n = roundsOf(c);
    const sec = sectionOfCard(c, a.slot, m?.kind);
    // R3: the first card asks for a prediction; the tool's strategies and misconceptions wait for it.
    const isFirst = deck[0]?.id === c.id;
    const gate = isFirst && !st.predict.done;
    const inRounds = c.kind === 'rounds' || c.kind === 'levels';
    const current = Array.from({ length: n }, (_, r) => r).find((r) => !roundDone(c, r)) ?? n;
    const done = current >= n;
    const bands = bandsToRehearse();

    // What a round's model looks like, once the teacher has said theirs.
    const roundModel = (r: number) => {
      if (c.kind === 'rounds') {
        const tr = plan.crux.threeReads[r];
        return (
          tr && (
            <div className={s.respond}>
              <span className={s.lab}>Model</span>
              <p style={{ fontWeight: 600 }}>
                <MathText>{q(tr.say)}</MathText>
              </p>
              <span className={cx(s.muted, s.small)}>
                <b>Listen for:</b> <MathText>{tr.listenFor}</MathText>
              </span>
            </div>
          )
        );
      }
      if (c.kind === 'levels' && m?.byBand) {
        const b = bands[r];
        const f = plan.crux.release.byBand[b];
        const tier = tierForBand(b);
        // This moment's own frame and way in, when it isn't at release; else the release ones.
        // A moment not at release never borrows the release's way in: it would fit the wrong moment.
        const frame = c.levelFrames?.[b] ?? f.frame;
        const nonverbal = c.levelNonverbal?.[b] ?? m.byBand[b].nonverbal ?? (c.levelFrames ? undefined : f.nonverbal);
        return (
          <div className={s.pc}>
            <b>
              {/* Every level hears the card's one question when it has one (Jordan, round 2). */}
              <MathText>{q(c.say?.[0] ?? m.byBand[b].say)}</MathText>
            </b>
            <span className={cx(s.muted, s.small)}>{tier ? TIER_WORDS[tier].frame : 'Their supports'}:</span>
            {c.levelFrames?.[b] ? (
              <span className={s.frame}>
                <MathText>{frame}</MathText>
              </span>
            ) : (
              <SupportList x={f} />
            )}
            {tier !== 'lower' && !c.levelFrames?.[b] && f.stretch && (
              <span className={s.small}>
                <b>At Level {stretchLevel(b)}, also:</b> <MathText>{f.stretch}</MathText>
              </span>
            )}
            {nonverbal && (
              <span className={s.small}>
                <b>{tier ? TIER_WORDS[tier].nonverbal : 'Without words'}:</b> <MathText>{nonverbal}</MathText> Then they say or write it.
              </span>
            )}
            <span className={cx(s.muted, s.small)}>{HOME[tier ?? 'lower']}</span>
          </div>
        );
      }
      return null;
    };

    return (
      <article className={cx(s.scard, isCrux && s.scardCrux, secCls(sec))}>
        {/* One persistent live region, so screen readers hear each change on the card. */}
        <span className={p.srOnly} aria-live="polite">
          {done
            ? `${c.name}: model and checks shown.`
            : inRounds
              ? `${c.name}: ${c.kind === 'levels' ? `${bandName(bands[current])}, round ${current + 1} of ${n}` : `read ${current + 1} of ${n}`}.`
              : ''}
        </span>
        <div className={s.stack} style={{ gap: 6 }}>
          <h3>{c.name}</h3>
          <div className={s.row}>
            <span className={s.pill}>
              {a.id} {a.title}
            </span>
            {/* The Language term below already names the section. */}
            {!(sec === 'language' && c.language) && <SecTag sec={sec} />}
            {isCrux && <Term term="Crux" className={s.pillCrux} />}
            {c.routine && <RoutineChip name={c.routine} />}
            {c.language && <Term term="Language" className={p.langPill} />}
          </div>
          {Object.keys(GLOSSARY)
            .filter((t) => st.shown[`gl:${t}`] && ((t === 'Crux' && isCrux) || (t === 'Language' && c.language)))
            .map((t) => (
              <span key={t} id={`gl-${t}`} className={cx(s.muted, s.small)}>
                <b>{t}:</b> {GLOSSARY[t]}
              </span>
            ))}
        </div>
        {isCrux && (
          <details className={s.more}>
            <summary>Today’s sentence</summary>
            <span className={s.small}>
              <MathText>{q(plan.clo.exemplar)}</MathText>
            </span>
          </details>
        )}
        <p className={s.small}>
          <b>Where we are:</b> <MathText>{where}</MathText>
        </p>
        {c.kind === 'math' ? (
          <>
            {/* IM's pictures aren't in the text: the card's description stands in for them. */}
            {(() => { const extra = (show ?? []).filter((l) => !inTask(a.task, l)); return extra.length > 0; })() && (
              <div className={s.stack} style={{ gap: 4 }}>
                <span className={s.lab}>What students see (Premo’s description)</span>
                <div className={s.flat}>
                  <IMLines lines={(show ?? []).filter((l) => !inTask(a.task, l))} />
                </div>
              </div>
            )}
            <div className={s.flat}>
              <IMLines lines={a.task} fill={fill(`task:${a.id}`, a.response, done)} />
            </div>
          </>
        ) : c.kind === 'rounds' && !show ? (
          // Three Reads reads the problem, so the problem is on the card.
          <div className={s.flat}>
            <IMLines lines={a.task} />
          </div>
        ) : (
          show && (
            <div className={s.flat}>
              <IMLines lines={show} />
            </div>
          )
        )}
        {isFirst && (
          <div className={cx(s.stack, s.flat)} style={{ gap: 6 }}>
            <span className={s.lab}>Predict first</span>
            <label htmlFor="predict-strategy" className={s.small}>
              One way a student might solve it
            </label>
            <textarea id="predict-strategy" value={st.predict.strategy} placeholder="A strategy you expect…" onChange={(e) => update((x) => ({ predict: { ...x.predict, strategy: e.target.value } }))} />
            <label htmlFor="predict-misconception" className={s.small}>
              One misconception you expect
            </label>
            <textarea id="predict-misconception" value={st.predict.misconception} placeholder="Where a student might go wrong…" onChange={(e) => update((x) => ({ predict: { ...x.predict, misconception: e.target.value } }))} />
            {gate ? (
              <div className={s.row}>
                <button type="button" className={cx(s.btn, s.sm)} onClick={() => update((x) => ({ predict: { ...x.predict, done: 'submitted' } }))}>
                  Save my predictions
                </button>
                <button type="button" className={cx(s.btn, s.sm, s.ghost)} onClick={() => update((x) => ({ predict: { ...x.predict, done: 'skipped' } }))}>
                  Skip
                </button>
              </div>
            ) : (
              <span className={cx(s.muted, s.small)}>{st.predict.done === 'skipped' ? 'Skipped.' : 'Saved to your planning record.'} The tool’s strategies and misconceptions show once you’ve solved it.</span>
            )}
          </div>
        )}
        {c.kind === 'release' && (
          <div className={s.stack} style={{ gap: 4 }}>
            <span className={s.lab}>Language supports · posted for the class</span>
            {(levels.length ? BANDS.filter((b) => levels.some((l) => bandForLevel(l) === b)) : BANDS).map((b) => (
              <div key={b} className={s.stack} style={{ gap: 4 }}>
                <span className={cx(s.lv, p.secLab, p.sec_language)}>{BAND_LEVELS[b]}</span>
                <SupportList x={plan.crux.release.byBand[b]} />
              </div>
            ))}
          </div>
        )}
        {c.student && (
          <p className={s.patSays}>
            <MathText>{c.student}</MathText>
          </p>
        )}

        {/* Rounds: each one's model shows as soon as it's said, then the next round. */}
        {inRounds &&
          Array.from({ length: Math.min(current, n) }, (_, r) => (
            <div key={r} className={cx(s.stack, s.reveal)} style={{ gap: 6 }}>
              <h4 className={s.lab}>{c.kind === 'levels' ? bandName(bands[r]) : `Read ${r + 1}`}</h4>
              {roundModel(r)}
            </div>
          ))}

        {!done && (
          <div className={s.stack} style={{ gap: 6 }}>
            {inRounds && (
              <span className={s.lab}>
                {c.kind === 'levels' ? `${bandName(bands[current])} · Round ${current + 1} of ${n}` : `Read ${current + 1} of ${n}`}
              </span>
            )}
            <p className={s.prompt} style={{ fontSize: 19 }}>
              <MathText>{c.kind === 'rounds' ? c.rounds![current].ask : c.ask}</MathText>
            </p>
            <span className={s.small}>
              <b>Aim:</b> <MathText>{c.kind === 'rounds' ? c.rounds![current].aim : c.aim}</MathText>
            </span>
            <div className={s.sayit}>
              {Icon.speak}
              <b>Say your move out loud.</b>
            </div>
          </div>
        )}

        {/* The script box sits under the question it answers. */}
        {(c.kind === 'rounds' || c.kind === 'release') && (
          <div className={s.stack} style={{ gap: 4 }}>
            <label htmlFor={`script-${c.id}`} className={s.lab}>
              Your script
            </label>
            <textarea
              id={`script-${c.id}`}
              value={st.scripts[c.id] ?? ''}
              placeholder={c.kind === 'rounds' ? 'Type what you’ll say for each read…' : 'Type how you’ll send students to work…'}
              onChange={(e) => update((x) => ({ scripts: { ...x.scripts, [c.id]: e.target.value } }))}
            />
          </div>
        )}
        {done && !gate && (
          <div className={cx(s.stack, s.reveal)}>
            {!inRounds && (
              <>
                <p className={cx(s.muted, s.small)}>
                  <b>You were asked:</b> <MathText>{c.ask}</MathText>
                </p>
                {say && say.length > 0 && (
                  <div className={s.respond}>
                    <h4 className={s.lab}>Model</h4>
                    {say.map((x, i) => (
                      <p key={i} style={{ fontWeight: 600 }}>
                        <MathText>{q(x)}</MathText>
                      </p>
                    ))}
                  </div>
                )}
              </>
            )}
            {c.notes && c.notes.length > 0 && (
              <div className={s.flat}>
                {c.notes.map((x, i, all) => (
                  <p key={i} className={s.small}>
                    <MathText>{x}</MathText>
                    {/* A last note ending "…the connection:" leads into the card's question; repeat it here so it points at something. */}
                    {i === all.length - 1 && /:\s*$/.test(x) && say?.[0] && (
                      <>
                        {' '}
                        <b>
                          <MathText>{q(say[0])}</MathText>
                        </b>
                      </>
                    )}
                  </p>
                ))}
              </div>
            )}
            {/* The guidance rule (docs/REHEARSAL-GUIDANCE-RULE.md): shown, then folded, in the same order on every card. */}
            {c.sounds && (
              <div className={s.flat}>
                <h4 className={s.lab}>Sounds like</h4>
                <MathText>{q(c.sounds)}</MathText>
              </div>
            )}
            {c.kind === 'release' && (
              <>
                <h4 className={s.lab}>By level</h4>
                <Frames />
              </>
            )}
            <div>
              <h4 className={s.lab}>Did yours do these?</h4>
              <div className={s.checks}>
                {checks.map((t, j) => (
                  <Check key={j} on={!!st.ticks[`${c.id}#${j}`]} onClick={() => toggle('ticks', `${c.id}#${j}`)}>
                    <MathText>{t}</MathText>
                  </Check>
                ))}
              </div>
            </div>
            {(c.avoid ?? m?.dont) && (
              <div className={s.avoid}>
                <h4 className={s.lab}>Avoid</h4>
                <p>
                  <MathText>{(c.avoid ?? m?.dont)!}</MathText>
                </p>
              </div>
            )}
            {folded(c, m)}
            <button type="button" className={s.flagbtn} aria-pressed={!!st.flags[c.id]} onClick={() => toggle('flags', c.id)}>
              {Icon.flag}
              {st.flags[c.id] ? 'Marked as hard' : 'Mark as hard'}
            </button>
          </div>
        )}
      </article>
    );
  };

  const stepRehearse = () => {
    if (plan.rehearsal) return deckRehearse();
    if (!cards.length) return <p className={s.flat}>No activities to rehearse.</p>;
    const i = Math.min(st.ai, cards.length - 1);
    const saidCount = cards.filter((c) => st.said[c.id]).length;
    return (
      <div className={s.stack}>
        <div className={s.dotsnav} role="group" aria-label="Rehearsal cards">
          {cards.map((c, j) => (
            <button
              key={c.id}
              type="button"
              className={cx(st.said[c.id] && s.said, st.flags[c.id] && s.flagged)}
              aria-current={j === i}
              aria-label={`Card ${j + 1}`}
              onClick={() => update({ ai: j })}
            >
              {j + 1}
            </button>
          ))}
        </div>
        {cardView(cards[i])}
        <p className={cx(s.muted, s.small)} style={{ textAlign: 'center' }}>
          {i + 1} of {cards.length} · {saidCount} said · {chosen.length} {chosen.length === 1 ? 'activity' : 'activities'}
        </p>
      </div>
    );
  };

  /** Where Rehearse is: the saved card if it's still in the deck, else the saved position. */
  const deckIndex = () => {
    const byId = st.cardId ? deck.findIndex((c) => c.id === st.cardId) : -1;
    return byId >= 0 ? byId : Math.min(st.ai, deck.length - 1);
  };

  const deckRehearse = () => {
    if (!deck.length) return <p className={s.flat}>No activities to rehearse.</p>;
    const i = deckIndex();
    const moves = deck.filter(isMove);
    const movesDone = moves.filter(cardDone).length;
    const moveNo = deck.slice(0, i + 1).filter(isMove).length;
    return (
      <div className={s.stack}>
        <div className={s.dotsnav} role="group" aria-label="Rehearsal cards">
          {deck.map((c, j) => (
            <button
              key={c.id}
              type="button"
              className={cx(cardDone(c) && s.said, st.flags[c.id] && s.flagged)}
              aria-current={j === i}
              aria-label={`Card ${j + 1}: ${c.name}${cardDone(c) ? ', said' : ''}${st.flags[c.id] ? ', marked as hard' : ''}`}
              onClick={() => update({ ai: j, cardId: c.id })}
            >
              {j + 1}
            </button>
          ))}
        </div>
        {deckView(deck[i])}
        <p className={cx(s.muted, s.small)} style={{ textAlign: 'center' }}>
          {isMove(deck[i]) ? `Move ${moveNo} of ${moves.length}` : 'Do the task first'} · {movesDone} said · about {rehearseMinutes(deck, nBands)} min, an estimate
        </p>
      </div>
    );
  };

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
        <span className={s.eyebrow}>{(im.coolDown.task ?? []).length ? 'Quick check before the cool-down' : 'Quick check before class ends'}</span>
        <p className={s.prompt} style={{ fontSize: 19 }}>
          <MathText>{q(plan.lessonSynthesis.check.question)}</MathText>
        </p>
        <span className={cx(s.muted, s.small)}>Students answer in the language objective’s form. Say a strong answer yourself first.</span>
        <Reveal k="lcheck" label="What a strong answer sounds like">
          <div className={s.flat}>
            <MathText>{q(plan.lessonSynthesis.check.sounds)}</MathText>
          </div>
        </Reveal>
      </section>
    </div>
  );

  const CARD_LABEL = { math: 'Do the math', launch: 'Launch (Three Reads)', release: 'Release · Work time', synthesis: 'Activity synthesis', moment: '' } as const;
  /** The cool-down cells the teacher filled, as "header (row n): value". */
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
  const synthCard = plan.rehearsal?.find((c) => c.activityId === cruxId && c.kind === 'synthesis');
  const LOOK_FORS = [
    { look: 'The language objective is said, and the teacher knows what it sounds like', sounds: plan.clo.exemplar },
    { look: `Three Reads launches ${cruxId}: situation, quantities, then the question`, sounds: plan.crux.threeReads[0]?.say ?? '' },
    { look: 'The language supports are in use at release, with the language named', sounds: plan.crux.release.successCriteria },
    { look: 'The teacher listens for students’ language, not only their answers', sounds: plan.crux.release.talkMoments[0] ?? '' },
    { look: `Students say the language objective at least once in the ${routineTitle(plan.crux.synthesis.routine)} synthesis`, sounds: synthCard?.sounds ?? plan.crux.synthesis.sounds },
  ];
  /** R7: the planning record as a printable page (one page where it fits); shown only when printing it. */
  /** Cards marked as hard, for the printed and copied records alike. */
  const flaggedCards = () =>
    plan.rehearsal
      ? deck.filter((c) => st.flags[c.id]).map((c) => `${c.activityId} ${c.name}`)
      : cards.filter((c) => st.flags[c.id]).map((c) => `${c.activityId} ${c.momentId ? moment(c.momentId)?.see : CARD_LABEL[c.kind]}`);
  const printRecord = () => {
    const bandsPicked = BANDS.filter((b) => !levels.length || levels.some((l) => bandForLevel(l) === b));
    return (
      <section className={p.printRecord} aria-hidden="true">
        <h1>
          Lesson {im.code} {im.title}: planning record
        </h1>
        <p className={p.prMeta}>
          {today()} · Grade 6 · Unit 3 · {levelsLine(levels)} · Version: {VERSION_FULL}
        </p>
        <div className={cx(p.prBlock, p.secCard, p.sec_language)}>
          <h2 className={cx(p.secLab, p.sec_language)}>Language objective</h2>
          <p>
            <b>Content:</b> <BoardLine text={plan.clo.board.content} />
          </p>
          <p>
            <b>Language:</b> <BoardLine text={plan.clo.board.language} />
          </p>
          <p>
            <b>Function:</b> {(plan.clo.functions ?? [plan.clo.function]).join(' + ')} · <b>Math words:</b> {plan.clo.precise.join(', ')}
            {plan.clo.mortar?.length ? <> · <b>Connecting words:</b> {plan.clo.mortar.join(', ')}</> : null}
          </p>
          {bandsPicked.map((b) => {
            const x = plan.crux.release.byBand[b];
            return (
              <p key={b}>
                <b>{BAND_LEVELS[b]}:</b> <MathText>{[...(x.supports ?? [x.frame]), ...(x.bank?.length ? [`Word bank: ${x.bank.join(' · ')}`] : [])].join(' · ')}</MathText>
              </p>
            );
          })}
          <p>
            <b>Exemplar:</b> <MathText>{q(plan.clo.exemplar)}</MathText>
          </p>
          <p>
            <b>My first try at a strong sentence:</b> {st.clo || '(not written)'}
          </p>
        </div>
        <div className={p.prBlock}>
          <h2>Activities</h2>
          <ul>
            {im.activities
              .filter((a) => chosen.includes(a.id))
              .map((a) => (
                <li key={a.id}>
                  {a.id} {a.title} · {a.minutes} min{a.id === cruxId ? ' · Crux' : ''}
                </li>
              ))}
          </ul>
        </div>
        <div className={p.prBlock}>
          <h2>My predictions</h2>
          {st.predict.done === 'skipped' && !st.predict.strategy && !st.predict.misconception ? (
            <p>I skipped predicting for this lesson.</p>
          ) : (
            <>
              <p>
                <b>Strategy:</b> {st.predict.strategy || '(none)'}
              </p>
              <p>
                <b>Misconception:</b> {st.predict.misconception || '(none)'}
              </p>
            </>
          )}
        </div>
        <div className={cx(p.prBlock, p.secCard, p.sec_launch)}>
          <h2>My scripts</h2>
          {(plan.rehearsal ?? []).filter((c) => st.scripts[c.id]?.trim()).length ? (
            (plan.rehearsal ?? [])
              .filter((c) => st.scripts[c.id]?.trim())
              .map((c) => (
                <p key={c.id}>
                  <b>{c.name}:</b> {st.scripts[c.id].trim()}
                </p>
              ))
          ) : (
            <p>(none typed)</p>
          )}
        </div>
        <div className={cx(p.prBlock, p.secCard, p.sec_lessonSynthesis)}>
          <h2 className={cx(p.secLab, p.sec_lessonSynthesis)}>Lesson synthesis</h2>
          <ul>
            {plan.lessonSynthesis.ideas.map((x, i) => (
              <li key={i}>
                <MathText>{x}</MathText>
              </li>
            ))}
          </ul>
          <p>
            <b>Quick check:</b> <MathText>{q(plan.lessonSynthesis.check.question)}</MathText>
          </p>
        </div>
        <div className={cx(p.prBlock, p.secCard, p.sec_coolDown)}>
          <h2 className={cx(p.secLab, p.sec_coolDown)}>Cool-down, as a student</h2>
          {coolCells().map((x, i) => (
            <p key={i}>
              <MathText>{x}</MathText>
            </p>
          ))}
          <p>{st.cool || '(no reasoning written)'}</p>
        </div>
        <div className={p.prBlock}>
          <h2>Marked as hard</h2>
          {flaggedCards().length ? (
            <ul>
              {flaggedCards().map((x, i) => (
                <li key={i}>{x}</li>
              ))}
            </ul>
          ) : (
            <p>None</p>
          )}
        </div>
        {plan.beforeClass.length > 0 && (
          <div className={p.prBlock}>
            <h2>Before class tomorrow</h2>
            <ul>
              {plan.beforeClass.map((t, i) => (
                <li key={i}>
                  <MathText>{t}</MathText>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className={p.prBlock}>
          <h2>Coach look-fors</h2>
          <ul>
            {LOOK_FORS.map((x, i) => (
              <li key={i}>{x.look}</li>
            ))}
          </ul>
        </div>
      </section>
    );
  };
  const record = () => {
    const flagged = flaggedCards().map((x) => `- ${x}`);
    return [
      `Lesson ${im.code} ${im.title}: planning record`,
      `${today()} · Grade 6 · Unit 3 · Activities rehearsed: ${chosen.join(', ')} · ${levelsLine(levels)} · Version: ${VERSION_FULL}`,
      ``,
      `LANGUAGE OBJECTIVE`,
      `Content: ${plan.clo.board.content}`,
      `Language: ${plan.clo.board.language}`,
      `Function: ${(plan.clo.functions ?? [plan.clo.function]).join(' + ')}`,
      `Math words: ${plan.clo.precise.join(', ')}`,
      ...(plan.clo.mortar?.length ? [`Connecting words: ${plan.clo.mortar.join(', ')}`] : []),
      ...BANDS.filter((b) => !levels.length || levels.some((l) => bandForLevel(l) === b)).map((b) => `Supports, ${BAND_LEVELS[b]}: ${[...(plan.crux.release.byBand[b].supports ?? [plan.crux.release.byBand[b].frame]), ...(plan.crux.release.byBand[b].bank?.length ? [`Word bank: ${plan.crux.release.byBand[b].bank!.join(' · ')}`] : [])].join(' · ')}`),
      `Exemplar: ${q(plan.clo.exemplar)}`,
      `My first try at a strong sentence: ${st.clo || '(not written)'}`,
      ``,
      `PREDICTIONS (BEFORE THE TOOL’S)`,
      st.predict.done === 'skipped' && !st.predict.strategy && !st.predict.misconception ? 'I skipped predicting for this lesson.' : `Strategy: ${st.predict.strategy || '(none)'}`,
      ...(st.predict.done === 'skipped' && !st.predict.strategy && !st.predict.misconception ? [] : [`Misconception: ${st.predict.misconception || '(none)'}`]),
      ``,
      `MY SCRIPTS`,
      ...((plan.rehearsal ?? []).filter((c) => st.scripts[c.id]?.trim()).map((c) => `${c.name}: ${st.scripts[c.id].trim()}`).concat(Object.values(st.scripts).some((v) => v.trim()) ? [] : ['(none typed)'])),
      ``,
      `COOL-DOWN, AS A STUDENT`,
      ...coolCells(),
      st.cool || '(no reasoning written)',
      ``,
      `LESSON SYNTHESIS`,
      ...plan.lessonSynthesis.ideas.map((x) => `- ${x}`),
      `Quick check: ${q(plan.lessonSynthesis.check.question)}`,
      ``,
      `MARKED AS HARD`,
      ...(flagged.length ? flagged : ['- None']),
      ``,
      ...(plan.beforeClass.length ? [`BEFORE CLASS TOMORROW`, ...plan.beforeClass.map((t) => `- ${t}`), ``] : []),
      `COACH LOOK-FORS`,
      ...LOOK_FORS.map((x) => `- ${x.look}. Sounds like: ${q(x.sounds)}`),
    ]
      .join('\n')
      // Plain text for a planning folder: fractions as a/b, mixed numbers as 16 2/3.
      .replace(/(\d)\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1 $2/$3')
      .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
      .replace(/\\\(|\\\)/g, '');
  };

  const stepCarry = () => (
    <div className={s.stackLg}>
      <section className={s.stack}>
        <h3>The language objective to post</h3>
        <p className={cx(s.muted, s.small)}>
          In students’ words, with an example that isn’t tomorrow’s answer. Print it, or put it on the board.
        </p>
        <p className={s.small}>
          <b>The level labels are for you, not your students.</b> Leave them off when you post the board, so no one is
          marked by level in front of the class. If you print it, cover them.
        </p>
        <div className={p.poster}>
          <span className={s.eyebrow}>Lesson {im.code} · Language objective</span>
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
        <ul className={s.clean}>
          {LOOK_FORS.map((x, i) => (
            <li key={i}>
              {x.look}.{' '}
              <span className={s.muted}>
                Sounds like: <MathText>{q(x.sounds)}</MathText>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <section className={cx(s.card, s.stack)}>
        <h3>Your planning record</h3>
        <p className={cx(s.muted, s.small)}>For your lesson planning folder and your coach. It includes the coach’s look-fors.</p>
        <div className={s.duo}>
          <button
            type="button"
            className={cx(s.btn, s.pri)}
            onClick={() => {
              const text = record();
              // On a phone, the share sheet sends it to Notes, Mail, Drive or Messages; elsewhere, copy.
              if (navigator.share) navigator.share({ title: `Lesson ${im.code} planning record`, text }).catch(() => undefined);
              else navigator.clipboard?.writeText(text).then(() => setToast('Copied'), () => setToast('Couldn’t copy'));
            }}
          >
            Share
          </button>
          <button
            type="button"
            className={s.btn}
            onClick={() => {
              navigator.clipboard?.writeText(record()).then(
                () => setToast('Copied'),
                () => setToast('Couldn’t copy'),
              );
            }}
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
              // Revoking at once can cancel the download in Safari; let it start first.
              setTimeout(() => URL.revokeObjectURL(url), 10000);
            }}
          >
            Download
          </button>
        </div>
        <details className={s.acc}>
          <summary>
            <b>Preview</b>
          </summary>
          <div className={s.accIn}>
            <textarea className={s.copybox} readOnly value={record()} />
          </div>
        </details>
      </section>
      {cutsList()}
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

  // --------------------------------------------------------------- actions per step
  const nextStep = () => {
    const cur = st.step;
    update((x) => ({
      completed: x.completed.includes(cur) ? x.completed : [...x.completed, cur],
      step: Math.min(cur + 1, STEPS.length - 1),
    }));
    window.scrollTo(0, 0);
  };
  const action = (): ReactNode => {
    const k = STEPS[st.step].key;
    const nextLabel = st.step < STEPS.length - 1 ? `Next: Step ${st.step + 2} “${STEPS[st.step + 1].name}”` : '';
    const btn = (label: string, on: () => void, disabled = false) => (
      <button type="button" className={cx(s.btn, s.pri)} disabled={disabled} onClick={on}>
        {label}
      </button>
    );
    // Nothing is locked (R3.4): writing first is the point, but a teacher can look first.
    if (k === 'clo' && !st.shown.clo) return btn(st.clo.trim() ? 'Compare with a strong sentence' : 'Show a strong sentence', () => toggle('shown', 'clo'));
    if (k === 'cool' && !st.shown.cool) return btn(st.cool.trim() || filled('cool') ? 'Check my answer' : 'Show IM’s answer', () => toggle('shown', 'cool'));
    if (k === 'rehearse' && plan.rehearsal && deck.length) {
      const i = deckIndex();
      const c = deck[i];
      const r = Array.from({ length: roundsOf(c) }, (_, x) => x).find((x) => !roundDone(c, x));
      if (i === 0 && !st.predict.done) return btn('Save my predictions', () => update((x) => ({ predict: { ...x.predict, done: 'submitted' } })));
      if (r !== undefined) return btn(c.kind === 'math' ? 'I solved it' : 'I said it', () => toggle('said', roundKey(c, r)));
      if (i < deck.length - 1)
        return btn('Next card →', () => {
          update({ ai: i + 1, cardId: deck[i + 1].id });
          window.scrollTo(0, 0);
        });
      const left = deck.findIndex((x) => !cardDone(x));
      if (left >= 0) return btn('Back to the ones you skipped', () => update({ ai: left, cardId: deck[left].id }));
    } else if (k === 'rehearse' && cards.length) {
      const i = Math.min(st.ai, cards.length - 1);
      const c = cards[i];
      if (!st.said[c.id]) return btn('I said it', () => toggle('said', c.id));
      if (i < cards.length - 1)
        return btn('Next card →', () => {
          update({ ai: i + 1 });
          window.scrollTo(0, 0);
        });
      const skipped = cards.findIndex((x) => !st.said[x.id]);
      if (skipped >= 0) return btn('Back to the ones you skipped', () => update({ ai: skipped }));
    }
    if (k === 'carry') return btn('In-class card', () => update({ view: 'incl' }));
    return btn(nextLabel, nextStep);
  };

  const STEP_VIEWS = [stepGoal, stepClo, stepCool, stepChoose, stepRehearse, stepSynth, stepCarry];

  // --------------------------------------------------------------- views
  const sheetAct = sheet?.startsWith('act:') ? actIm(sheet.slice(4)) : undefined;
  const sheetRoutine = sheet?.startsWith('rt:') ? findRoutine(sheet.slice(3)) : null;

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
          <button
            type="button"
            className={p.widaTrigger}
            onClick={() => setSheet('wida')}
          >
            <span className={p.widaLabel}>WIDA</span>
            <span className={p.widaValue}>{levels.length ? levels.join(' · ') : 'Select levels'}</span>
          </button>
          <div className={p.ministeps}>
            {STEPS.map((x, i) => {
              const isCurrent = !!(st.started && i === st.step);
              const isDone = !!(st.started && st.completed.includes(i) && i !== st.step);
              const cls = cx(
                p.ministep,
                isCurrent ? p.current : undefined,
                isDone ? p.done : undefined,
              );
              return (
                <button
                  key={x.key}
                  type="button"
                  className={cls}
                  onClick={() => {
                    if (!st.started) update({ started: Date.now() });
                    go(i);
                  }}
                >
                  <span className={p.num}>{i + 1}</span>
                  <span className={p.label}>{x.name}</span>
                  <span className={p.status}>
                    {isDone ? '✓' : isCurrent ? '●' : `${minutes(x.key, x.min)} min`}
                  </span>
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
                go(st.started ? st.step : 0);
              }}
            >
              {Icon.play}
              {st.started ? `Resume: ${STEPS[st.step].name}` : 'Start planning'}
            </button>
            <button
              type="button"
              className={p.resetIcon}
              aria-label="Start over"
              title="Start over"
              onClick={() => setConfirmReset(true)}
            >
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
    const i = st.step;
    const x = STEPS[i];
    // In Rehearse, Back steps through the cards before it leaves the step.
    const card = x.key === 'rehearse' && plan.rehearsal && deck.length ? deckIndex() : 0;
    const back = () => {
      if (card > 0) {
        update({ ai: card - 1, cardId: deck[card - 1].id });
        window.scrollTo(0, 0);
      } else if (i === 0) update({ view: 'home' });
      else go(i - 1);
    };
    return (
      <>
        <div className={s.bar}>
          <button type="button" className={s.backBtn} onClick={back}>
            {Icon.back} {card > 0 ? `Back to card ${card}` : i === 0 ? 'Back to overview' : `Back to step ${i}`}
          </button>
          <span />
          <button type="button" className={s.iconbtn} aria-label="Home" onClick={() => update({ view: 'home' })}>
            {Icon.home}
          </button>
        </div>
        <main className={s.main}>
          <header className={s.stephead}>
            <span className={s.eyebrow}>Step {i + 1} · About {minutes(x.key, x.min)} min</span>
            <SecTag sec={sectionOfStep(x.key)} />
            <h2>{x.name}</h2>
          </header>
          {STEP_VIEWS[i]()}
        </main>
        <div className={s.act}>{action()}</div>
      </>
    );
  };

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
          <span className={s.eyebrow}>Language objective</span>
          <p className={s.nowSay} style={{ fontSize: 19 }}>
            <BoardLine text={plan.clo.board.content} />
            <br />
            <BoardLine text={plan.clo.board.language} />
          </p>
        </section>
        <div className={s.mv}>
          <span className={cx(s.lab, p.secLab, p.sec_launch)}>Launch · Three Reads</span>
          {plan.crux.threeReads.map((r, i) => (
            <span key={i} className={s.mvDo}>
              {i + 1}. <MathText>{q(r.say)}</MathText>
            </span>
          ))}
        </div>
        {(() => {
          // A lesson IM runs over two days (6.3.17): show where Day 1 ends.
          const day2 = plan.rehearsal?.find((c) => /^Start of Day 2/.test(c.where ?? ''));
          return day2 ? (
            <div className={s.mv}>
              <span className={s.lab}>Day 1 ends · Day 2 starts here</span>
              <span className={s.mvIf}>
                <MathText>{day2.where.replace(/^Start of Day 2[:.]\s*/, '').replace(/^./, (x) => x.toUpperCase())}</MathText>
              </span>
            </div>
          ) : null;
        })()}
        <div className={s.mv}>
          <span className={cx(s.lab, p.secLab, p.sec_work)}>Release · Work time</span>
          <span className={s.mvDo}>
            <MathText>{q(plan.crux.release.say)}</MathText>
          </span>
          <span className={s.mvIf}>
            <MathText>{plan.crux.release.successCriteria}</MathText>
          </span>
        </div>
        <Frames />
        <div className={s.mv}>
          <span className={cx(s.lab, p.secLab, p.sec_activitySynthesis)}>Activity synthesis · {routineTitle(plan.crux.synthesis.routine)}</span>
          {/* What the teacher rehearsed on the synthesis card, when there is one. */}
          <span className={s.mvDo}>
            <MathText>{q(plan.crux.synthesis.prompt)}</MathText>
          </span>
          <span className={s.mvIf}>
            Listen for: <MathText>{q(plan.crux.synthesis.sounds)}</MathText>
          </span>
        </div>
        {/* Where students get stuck at the crux, including the points no card rehearses. */}
        {(() => {
          const pc = actPlan(cruxId);
          const items = pc ? [...pc.misconceptions, ...pc.barriers] : [];
          return (
            items.length > 0 && (
              <div className={s.mv}>
                <span className={s.lab}>Watch for</span>
                <ul className={s.clean}>
                  {items.map((x, i) => (
                    <li key={i}>
                      <MathText>{x}</MathText>
                    </li>
                  ))}
                </ul>
              </div>
            )
          );
        })()}
        {/* When it goes wrong: the crux moments you rehearsed, one line each. */}
        {plan.rehearsal
          ? // The crux moments as rehearsed: what the card said, for when 7.2-style earlier work was skipped, and the lowest level picked.
            deck
              .filter((c) => c.activityId === cruxId && c.momentId && (c.kind === 'moment' || c.kind === 'levels'))
              .map((c) => {
                const m = moment(c.momentId!)!;
                const skipped = c.ifSkipped && !chosen.includes(c.ifSkipped.activityId) ? c.ifSkipped : null;
                const line =
                  c.kind === 'levels' && m.byBand
                    ? (c.say?.[0] ?? m.byBand[bandsToRehearse()[0]].say)
                    : (skipped?.say ?? c.say ?? [m.say ?? ''])[0];
                return (
                  <div key={c.id} className={s.mv}>
                    <span className={s.mvIf}>
                      If: <MathText>{c.student ?? m.see}</MathText>
                    </span>
                    <span className={s.mvDo}>
                      <MathText>{q(line)}</MathText>
                    </span>
                  </div>
                );
              })
          : (actPlan(cruxId)?.momentIds ?? [])
              .map(moment)
              .filter((m): m is Moment => !!m && !!(m.say || m.byBand))
              .map((m) => (
                <div key={m.id} className={s.mv}>
                  <span className={s.mvIf}>
                    If: <MathText>{m.see}</MathText>
                  </span>
                  <span className={s.mvDo}>
                    <MathText>{q(m.say ?? m.byBand![bandForLevel(levels[0] ?? 3)].say)}</MathText>
                  </span>
                </div>
              ))}
        {cutsList()}
      </main>
    </>
  );

  return (
    <ImagesCtx.Provider value={lesson.images ?? {}}>
    <Ctx.Provider value={{ st, toggle, setSheet, premo, plan, levels }}>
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
            Pick the WIDA levels of the multilingual learners in this class. Supports are written for Levels 1–2, 3–4 and 5–6. Within each pair, the higher level gets less help and a stretch.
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
          <p className={p.confirmMsg}>
            This clears your answers and progress for this lesson. You can’t undo this.
          </p>
          <div className={p.confirmBtns}>
            <button type="button" className={cx(s.btn, p.confirmCancel)} onClick={() => setConfirmReset(false)}>
              Keep working
            </button>
            <button
              type="button"
              className={cx(s.btn, p.confirmDestructive)}
              onClick={() => { reset(); setConfirmReset(false); }}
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
    </Ctx.Provider>
    </ImagesCtx.Provider>
  );
}
