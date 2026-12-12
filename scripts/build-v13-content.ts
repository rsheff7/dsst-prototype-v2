/**
 * Builds the v1.3.0 lesson content (content/u3/v13/<code>.json) for the DSST Dec 4 edits.
 *
 *   node --experimental-strip-types scripts/build-v13-content.ts            all lessons
 *   node --experimental-strip-types scripts/build-v13-content.ts 6.3.11     one lesson
 *
 * Inputs, per lesson: content/u3/im (IM, verbatim), content/u3/plan and content/u3/premo
 * (existing Premo content), and content/u3/v13/authored/<code>.json (the generated fields:
 * Premo CLO, stamps, strong sentences, 4D and 4E plans, 4F responses). Generated fields are
 * authored ahead of time and reviewed, as all Unit 3 content is; nothing is generated at runtime.
 *
 * Copies IM's words without change (Learning Goals, lesson synthesis, responses). Takes the
 * WIDA 3–4 frames from the plan's developing-band supports. Pairs misconceptions with back
 * pocket questions where the plan's lists line up one to one; otherwise the authored file must.
 *
 * #12 quality gate, for the cool-down and every activity exemplar:
 *   1. Does IM's response already use the frame and the language demands? Then path "im".
 *   2. Else, does the authored strong sentence pass: frame used, ≤ 60 words, math checked by
 *      hand (`mathChecked: true`)? Then path "generated".
 *   3. Else path "fallback": IM's response, a blank frame, and the reflection question.
 * Prints a table of the paths for BUILD_NOTES.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { UNIT_DIR } from './lib/unit.mjs';
import type { V13Activity, V13Exemplar, V13Lesson, V13Pair } from '../src/lib/u3/v13Types.ts';

// UNIT=<g.u> picks the unit (default 6.3; scripts/lib/unit.mjs).
const ROOT = UNIT_DIR;
const read = (p: string) => JSON.parse(fs.readFileSync(p, 'utf8'));
const has = (p: string) => fs.existsSync(p);

type Authored = {
  clo?: { content: string; language: string };
  coolDown?: { type?: string | null; strongSentence?: string; mathChecked?: boolean };
  activities?: Record<
    string,
    {
      stamp?: string;
      strongSentence?: string;
      mathChecked?: boolean;
      strategies?: string[];
      pairs?: V13Pair[];
      reads?: { r1: string; r2: string; r3: string };
      monitor?: { directionsCfs: string; grouping: string; strategies: string };
      synthesis?: { prompts: string[]; stamps: string[] };
      responses?: string[];
    }
  >;
};

const REFLECTION = 'How could a student say this using today’s sentence frame?';
const plain = (s: string) =>
  s
    .replace(/\\\(|\\\)/g, '')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2')
    .replace(/\\boldcdot/g, '·')
    .replace(/[“”"’‘]/g, '')
    .replace(/\s+/g, ' ')
    .toLowerCase();
const words = (s: string) => s.split(/\s+/).filter(Boolean).length;

/** The frame is used when most of its fixed parts appear, in order. */
function usesFrame(text: string, frames: string[]): boolean {
  const t = plain(text);
  return frames.some((f) => {
    const parts = f
      .split(/_{2,}/)
      .map((x) => plain(x).replace(/^[\s,.]+|[\s,.]+$/g, ''))
      .filter((x) => x.length > 2);
    if (!parts.length) return false;
    let at = 0;
    let hit = 0;
    for (const p of parts) {
      const i = t.indexOf(p, at);
      if (i >= 0) {
        hit++;
        at = i + p.length;
      }
    }
    return hit / parts.length >= 0.75;
  });
}
/** The language demands are used when at least two of the lesson's math words appear (or all, if fewer). */
function usesDemands(text: string, precise: string[]): boolean {
  const t = plain(text);
  const n = precise.filter((w) => t.includes(plain(w))).length;
  return n >= Math.min(2, precise.length);
}

function gate(imResponse: string[] | null, strong: string | undefined, mathChecked: boolean | undefined, frames: string[], precise: string[]): V13Exemplar {
  const im = (imResponse ?? []).filter((l) => !/^\[image|^Description:/.test(l));
  const imText = im.join(' ');
  const imUsesFrame = !!imText && usesFrame(imText, frames);
  const imUsesDemands = !!imText && usesDemands(imText, precise);
  const base = { imResponse: imResponse ?? [] };
  if (imUsesFrame && imUsesDemands)
    return { ...base, strongSentence: null, path: 'im', gate: { imUsesFrame, imUsesDemands, words: null, frameOk: null, mathChecked: null } };
  const w = strong ? words(strong) : null;
  const frameOk = strong ? usesFrame(strong, frames) : null;
  const ok = !!strong && frameOk === true && (w ?? 99) <= 60 && mathChecked === true;
  if (ok) return { ...base, strongSentence: strong!, path: 'generated', gate: { imUsesFrame, imUsesDemands, words: w, frameOk, mathChecked: mathChecked ?? null } };
  return {
    ...base,
    strongSentence: null,
    path: 'fallback',
    frame: frames[0],
    reflection: REFLECTION,
    gate: { imUsesFrame, imUsesDemands, words: w, frameOk, mathChecked: mathChecked ?? null },
  };
}

function build(code: string) {
  const im = read(path.join(ROOT, 'im', `${code}.json`));
  const plan = read(path.join(ROOT, 'plan', `${code}.json`));
  const premo = read(path.join(ROOT, 'premo', `${code}.json`));
  const authoredPath = path.join(ROOT, 'v13', 'authored', `${code}.json`);
  const au: Authored = has(authoredPath) ? read(authoredPath) : {};
  const crux: string = premo.crux;
  const frames: string[] = (plan.crux.release.byBand.developing.supports ?? [plan.crux.release.byBand.developing.frame]).slice(0, 2);
  const precise: string[] = plan.clo.precise ?? [];
  const missing: string[] = [];

  const activities: Record<string, V13Activity> = {};
  for (const a of im.activities) {
    const pa = plan.activities.find((x: { id: string }) => x.id === a.id);
    const aa = au.activities?.[a.id] ?? {};
    const isCrux = a.id === crux;
    const paired: V13Pair[] | null =
      aa.pairs ?? (pa && pa.misconceptions.length === pa.backPocket.length ? pa.misconceptions.map((e: string, i: number) => ({ error: e, bpq: pa.backPocket[i] })) : null);
    const reads =
      aa.reads ??
      (isCrux && plan.crux.threeReads.length === 3
        ? { r1: plan.crux.threeReads[0].listenFor, r2: plan.crux.threeReads[1].listenFor, r3: plan.crux.threeReads[2].listenFor }
        : null);
    const built = !!aa.stamp;
    if (!aa.stamp) missing.push(`${a.id} stamp`);
    if (!paired) missing.push(`${a.id} pairs`);
    if (built && (!aa.monitor || !aa.synthesis || !aa.responses)) missing.push(`${a.id} 4D/4E/4F`);
    activities[a.id] = {
      stamp: aa.stamp ?? '',
      exemplar: built ? gate(a.response, aa.strongSentence, aa.mathChecked, frames, precise) : null,
      strategies: aa.strategies ?? pa?.strategies ?? [],
      pairs: paired ?? [],
      reads,
      monitor: aa.monitor ?? null,
      synthesis: aa.synthesis ?? null,
      responses: aa.responses ?? [],
    };
  }
  const hasCool = (im.coolDown.task ?? []).length > 0;
  if (!au.clo) missing.push('clo');
  const out: V13Lesson = {
    code,
    status: 'draft',
    complete: missing.length === 0,
    learningGoals: im.goals.map((g: { text: string }) => g.text),
    clo: au.clo ?? { content: '', language: '' },
    frames,
    lessonSynthesis: im.lessonSynthesis,
    coolDown: {
      minutes: im.coolDown.minutes ?? null,
      type: au.coolDown?.type ?? null,
      exemplar: hasCool && au.coolDown ? gate(im.coolDown.response, au.coolDown.strongSentence, au.coolDown.mathChecked, frames, precise) : null,
    },
    activities,
  };
  fs.mkdirSync(path.join(ROOT, 'v13'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'v13', `${code}.json`), JSON.stringify(out, null, 2) + '\n');
  const paths = [`cool-down: ${out.coolDown.exemplar?.path ?? (hasCool ? 'not built' : 'no cool-down')}`, ...Object.entries(activities).map(([id, x]) => `${id}${id === crux ? ' (crux)' : ''}: ${x.exemplar?.path ?? 'not built'}`)];
  return { code, complete: out.complete, paths, missing };
}

const codes = process.argv.slice(2).length
  ? process.argv.slice(2)
  : fs
      .readdirSync(path.join(ROOT, 'plan'))
      .filter((f) => f.endsWith('.json'))
      .map((f) => f.replace(/\.json$/, ''))
      .sort((a, b) => Number(a.split('.')[2]) - Number(b.split('.')[2]));
for (const c of codes) {
  const r = build(c);
  console.log(`${r.code} ${r.complete ? 'complete' : 'partial'} · ${r.paths.join(' · ')}${r.missing.length ? ` · missing: ${r.missing.join(', ')}` : ''}`);
}
