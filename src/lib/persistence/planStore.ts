/**
 * The one place the planning view saves and loads a teacher's plan (Phase 1 Technical
 * Design §6.4). localStorage now; Supabase (`plans.state`) later, behind the same interface.
 * No component touches localStorage directly.
 *
 * Keys: v2 plans live at `dsst-plan:v2:<lessonId>`. Plans saved by v1.1.0–v1.2.0 live at
 * `dsst-plan:<lessonId>`; they're migrated on load and the old key is left as it was, so
 * nothing a teacher saved is ever overwritten.
 */
import type { WidaLevel } from '@/lib/eld/types';
import {
  PLAN_SCHEMA_VERSION,
  STEP_KEYS,
  freshAct,
  freshPlan,
  type ActPlan,
  type CompletionKey,
  type PlanState,
  type StepKey,
} from '@/types/plan';

const keyV2 = (lessonId: string) => `dsst-plan:v2:${lessonId}`;
const keyV1 = (lessonId: string) => `dsst-plan:${lessonId}`;

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    return null;
  }
}

/** v1.2.0's seven steps, by position, in the new keys. Rehearse folds into Step 4. */
const V1_STEPS: StepKey[] = ['endGoal', 'clo', 'coolDown', 'activities', 'activities', 'lessonSynthesis', 'record'];

type V1 = {
  v?: number;
  view?: string;
  step?: number;
  completed?: number[];
  started?: number | null;
  levels?: WidaLevel[];
  extra?: string[];
  clo?: string;
  cool?: string;
  shown?: Record<string, boolean>;
  said?: Record<string, boolean>;
  ticks?: Record<string, boolean>;
  flags?: Record<string, boolean>;
  cells?: Record<string, string>;
  scripts?: Record<string, string>;
  predict?: { strategy?: string; misconception?: string; done?: string };
};

const str = (x: unknown) => (typeof x === 'string' ? x : '');
const rec = <T>(x: unknown): Record<string, T> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, T>) : {});

/**
 * A plan saved before v1.3.0 (state `v` 2 or 3: schema v1) brought to schema v2.
 * - Step numbers become keys; done steps become `completion`.
 * - Activities the teacher added (`extra`) join the crux in `activitiesSelected`.
 * - Predictions (R3) move to the crux's 4A strategies and 4B first misconception.
 * - The Three Reads script becomes 4C's launch script; the send-to-work script, 4D's.
 * - The cool-down reasoning becomes the Step 3 exemplar.
 * - The old Step 2 "strong sentence at the crux" has no field in v2 (#10 removed it), so it's
 *   kept in `legacy.cruxSentence` and printed in the record.
 * Anything unreadable starts fresh rather than crash.
 */
export function migrateV1toV2(old: unknown, cruxId: string): PlanState | null {
  if (!old || typeof old !== 'object') return null;
  const o = old as V1;
  if (o.v !== 2 && o.v !== 3) return null;
  const x = freshPlan(cruxId);
  const step = typeof o.step === 'number' ? o.step : 0;
  const doneIdx = o.v === 2 ? Array.from({ length: Math.max(0, step) }, (_, i) => i) : Array.isArray(o.completed) ? o.completed : [];
  const completion = Array.from(new Set(doneIdx.map((i) => V1_STEPS[i]).filter(Boolean))) as CompletionKey[];
  const scripts = rec<string>(o.scripts);
  const crux: ActPlan = freshAct();
  crux.strategies = str(o.predict?.strategy);
  if (str(o.predict?.misconception)) crux.misconceptions[0] = { error: str(o.predict?.misconception), bpq: '' };
  crux.launchScript = str(scripts[`launch:${cruxId}`]);
  crux.monitorScript = str(scripts[`release:${cruxId}`]);
  const other = Object.fromEntries(Object.entries(scripts).filter(([k, v]) => v.trim() && k !== `launch:${cruxId}` && k !== `release:${cruxId}`));
  return {
    ...x,
    view: o.view === 'incl' ? 'step' : o.view === 'step' ? 'step' : 'home',
    step: V1_STEPS[Math.min(Math.max(0, step), V1_STEPS.length - 1)],
    completion,
    started: typeof o.started === 'number' ? o.started : null,
    levels: Array.isArray(o.levels) ? o.levels : [],
    activitiesSelected: Array.from(new Set([cruxId, ...(Array.isArray(o.extra) ? o.extra : [])])).filter(Boolean),
    coolDown: { exemplar: str(o.cool) },
    cells: rec<string>(o.cells),
    act: { [cruxId]: crux },
    shown: rec<boolean>(o.shown),
    ticks: rec<boolean>(o.ticks),
    flags: rec<boolean>(o.flags),
    said: rec<boolean>(o.said),
    legacy: {
      ...(str(o.clo).trim() ? { cruxSentence: str(o.clo) } : {}),
      ...(Object.keys(other).length ? { scripts: other } : {}),
    },
  };
}

/** Only the string values of an object, over the defaults: a null or a number never reaches a .trim(). */
const strs = <T extends Record<string, string>>(base: T, x: unknown): T => {
  const out = { ...base };
  for (const [k, v] of Object.entries(rec<unknown>(x))) if (typeof v === 'string') (out as Record<string, string>)[k] = v;
  return out;
};
const bools = (x: unknown): Record<string, boolean> =>
  Object.fromEntries(Object.entries(rec<unknown>(x)).filter(([, v]) => typeof v === 'boolean')) as Record<string, boolean>;
const strMap = (x: unknown): Record<string, string> =>
  Object.fromEntries(Object.entries(rec<unknown>(x)).filter(([, v]) => typeof v === 'string')) as Record<string, string>;
const objs = (x: unknown): Record<string, unknown>[] =>
  Array.isArray(x) ? x.filter((y): y is Record<string, unknown> => !!y && typeof y === 'object' && !Array.isArray(y)) : [];

/** One activity's work, every field checked: anything malformed falls back to the fresh value, the rest is kept. */
function normalizeAct(raw: unknown): ActPlan {
  const b = freshAct();
  const a = rec<unknown>(raw);
  const rows = objs(a.misconceptions).map((r) => ({ error: str(r.error), bpq: str(r.bpq) }));
  return {
    exemplar: str(a.exemplar),
    strategies: str(a.strategies),
    misconceptions: rows.length ? rows : b.misconceptions,
    reads: strs(b.reads, a.reads),
    launchScript: str(a.launchScript),
    monitor: strs(b.monitor, a.monitor),
    monitorScript: str(a.monitorScript),
    synthesis: strs(b.synthesis, a.synthesis),
    rehearsal: objs(a.rehearsal).map((r) => ({ errorRef: str(r.errorRef), response: str(r.response) })).filter((r) => r.errorRef),
    done: Array.isArray(a.done) ? (a.done.filter((x) => typeof x === 'string') as ActPlan['done']) : [],
  };
}

/** A v2 plan with any missing or malformed field filled from a fresh one, so old or damaged saves never crash the page. */
export function normalize(raw: unknown, cruxId: string): PlanState | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  if (r.schemaVersion !== PLAN_SCHEMA_VERSION) return null;
  const f = freshPlan(cruxId);
  const act = Object.fromEntries(Object.entries(rec<unknown>(r.act)).map(([id, a]) => [id, normalizeAct(a)]));
  if (cruxId && !act[cruxId]) act[cruxId] = freshAct();
  const selected = Array.isArray(r.activitiesSelected) ? r.activitiesSelected.filter((x): x is string => typeof x === 'string') : [];
  const legacy = rec<unknown>(r.legacy);
  const reveals = Object.fromEntries(
    Object.entries(rec<unknown>(r.reveals))
      .filter(([, v]) => v && typeof v === 'object')
      .map(([k, v]) => {
        const x = v as Record<string, unknown>;
        return [k, { revealedAt: str(x.revealedAt), withInput: x.withInput === true }];
      }),
  );
  const coachFlags = Object.fromEntries(
    Object.entries(rec<unknown>(r.coachFlags))
      .filter(([, v]) => v && typeof v === 'object')
      .map(([k, v]) => {
        const x = v as Record<string, unknown>;
        return [k, { on: x.on === true, note: str(x.note) }];
      }),
  );
  return {
    ...f,
    schemaVersion: PLAN_SCHEMA_VERSION,
    view: r.view === 'home' || r.view === 'step' || r.view === 'incl' ? r.view : f.view,
    step: STEP_KEYS.includes(r.step as StepKey) ? (r.step as StepKey) : 'endGoal',
    completion: Array.isArray(r.completion) ? (r.completion.filter((x) => typeof x === 'string') as CompletionKey[]) : [],
    actCursor: typeof r.actCursor === 'string' ? r.actCursor : f.actCursor,
    started: typeof r.started === 'number' ? r.started : f.started,
    levels: Array.isArray(r.levels) ? (r.levels.filter((x) => typeof x === 'number') as WidaLevel[]) : [],
    activitiesSelected: selected.length ? Array.from(new Set([...(cruxId ? [cruxId] : []), ...selected])) : f.activitiesSelected,
    clo: strs(f.clo, r.clo),
    coolDown: strs(f.coolDown, r.coolDown),
    cells: strMap(r.cells),
    act,
    reveals,
    firstTry: strMap(r.firstTry),
    coachFlags,
    shown: bools(r.shown),
    ticks: bools(r.ticks),
    flags: bools(r.flags),
    said: bools(r.said),
    ...(Object.keys(legacy).length
      ? { legacy: { ...(typeof legacy.cruxSentence === 'string' ? { cruxSentence: legacy.cruxSentence } : {}), ...(Object.keys(strMap(legacy.scripts)).length ? { scripts: strMap(legacy.scripts) } : {}) } }
      : {}),
  };
}

/** Parse stored JSON; a corrupt entry reads as nothing rather than throwing. */
const parse = (text: string | null): unknown => {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/** The teacher's saved plan for a lesson, migrated to v2; null when there is none. */
export async function load(lessonId: string, cruxId = ''): Promise<PlanState | null> {
  const ls = storage();
  if (!ls) return null;
  let v2Text: string | null = null;
  let v1Text: string | null = null;
  try {
    v2Text = ls.getItem(keyV2(lessonId));
    v1Text = ls.getItem(keyV1(lessonId));
  } catch {
    return null;
  }
  try {
    const v2 = normalize(parse(v2Text), cruxId);
    if (v2) return v2;
  } catch {
    /* fall through to the v1.2.0 plan */
  }
  try {
    const v1 = migrateV1toV2(parse(v1Text), cruxId);
    return v1 ? normalize(v1, cruxId) : null;
  } catch {
    return null;
  }
}

/** Save the whole plan. Resolves false when the browser won't store it (private mode, full). */
export async function save(lessonId: string, plan: PlanState): Promise<boolean> {
  const ls = storage();
  if (!ls) return false;
  try {
    ls.setItem(keyV2(lessonId), JSON.stringify(plan));
    return true;
  } catch {
    return false;
  }
}

/** Whether this browser will store plans at all (false in some private modes, or when storage is full). */
export function canStore(): boolean {
  const ls = storage();
  if (!ls) return false;
  try {
    ls.setItem('dsst-plan:probe', '1');
    ls.removeItem('dsst-plan:probe');
    return true;
  } catch {
    return false;
  }
}

/** Share a plan with the teacher's coach. Phase 1 (accounts) builds this. */
export async function share(lessonId: string, coachEmail: string): Promise<void> {
  void lessonId;
  void coachEmail;
  throw new Error('not implemented');
}
