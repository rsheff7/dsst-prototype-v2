/**
 * Premo Collaboration (Collab): the five tools, fed from the same authored Unit 3 content
 * that Premo Prep v1.3.0 shows (docs/TOOLS-PLAN-ALIGNMENT.md §3.4). Like toPathway, this
 * only reshapes: every line comes from the IM layer, the Premo layer, the plan file or the
 * v1.3.0 file, picked the way PlanApp picks it. Where the tools have a field the authored
 * content doesn't fill (language demand, how often a pattern appears), it is left out,
 * never made up.
 */
import type {
  Activity,
  ActivityFunction,
  AnticipatedThinkingActivity,
  DecisionGuideActivity,
  ELSFInferenceActivity,
  LessonData,
  MlrInferenceActivity,
  MlrRef,
  ThinkingPattern,
  WristbandActivity,
} from '@/lib/types';
import type { MlrNumber } from '@/lib/mlrs';
import type { U3Lesson } from './types';
import type { PlanLesson } from './planTypes';
import type { V13Lesson } from './v13Types';
import type { CollabMatch } from './collabMatch';
import type { DecisionScenario, ScenarioType, TeacherMove } from '@/lib/types';

const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', x: 'ˣ', a: 'ᵃ', b: 'ᵇ', d: 'ᵈ', m: 'ᵐ', i: 'ⁱ', k: 'ᵏ', t: 'ᵗ', y: 'ʸ',
};
/** Exponents in TeX as superscript characters: 3^2 → 3², 2^{20} → 2²⁰, 3^x → 3ˣ, 18^\circ → 18°. An exponent
 * with a symbol that has no superscript character keeps the caret: 2^{p/q} → 2^(p/q). */
export function superscripts(tex: string): string {
  // Degrees (Unit 7's temperatures): 18^\circ → 18°.
  return tex.replace(/\^\s*(?:\{\s*\\circ\s*\}|\\circ)(\s*(?:\\text\s*\{?\s*)?[CF](?![a-z])\}?)?/g, (_m, unit?: string) => `°${unit ? unit.replace(/[^CF]/g, '') : ''}`).replace(/\^\s*(?:\{([^{}]*)\}|([0-9a-zA-Z]))/g, (_m, braced: string | undefined, one: string | undefined) => {
    const e = (braced ?? one ?? '').replace(/\s+/g, '');
    const chars = [...e];
    if (chars.length && chars.every((c) => SUP[c])) return chars.map((c) => SUP[c]).join('');
    return braced != null ? `^(${e})` : `^${e}`;
  });
}

/** IM's \( … \) math as plain text, since the tools render strings (MathText's rules). */
export function plainMath(text: string): string {
  // A whole number before a fraction is a mixed number, written inside the math (1\frac{1}{2})
  // or just outside it (IM's 1\(\frac12\)): "1 1/2", never "11/2".
  const frac = (a: string, b: string) => {
    const g = (x: string) => (/[\s+\-·×÷]|\\(boldcdot|cdot|times|div)/.test(x.trim()) ? `(${x.trim()})` : x.trim());
    return `${g(a)}/${g(b)}`;
  };
  return text
    // IM's titles and goals write some maths as $x+p=q$ (see MathText): read it as \( … \).
    .replace(/(?<![\\\w])\$(?=[a-zA-Z\\])([^$\n]*?\S)\$/g, '\\($1\\)')
    // …and IM's titles that open on a digit ($0.75t-21$, $2(x+3)$): no spaces and a letter inside, so "$5" stays money.
    .replace(/(?<![\\\w])\$(\d[^$\s]*[a-zA-Z][^$\s]*)\$/g, '\\($1\\)')
    .replace(/(\d)\\\((\s*\\frac)/g, '$1 \\($2')
    .replace(/\\\$/g, '$')
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, tex: string) =>
    tex
      .replace(/\\displaystyle\s*/g, '')
      .replace(/\\dfrac/g, '\\frac')
      // IM's fill-in boxes (6.6.14) and its script l for length (6.6.18).
      .replace(/\\boxed\s*\{\s*\\phantom\s*\{[^{}]*\}\s*\}/g, '□')
      .replace(/\\ell\b/g, 'ℓ')
      .replace(/[\s\S]*/, superscripts)
      .replace(/(\d)\s*\\frac/g, '$1 \\frac')
      .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_m, a: string, b: string) => frac(a, b))
      .replace(/\\frac\s*(\S)\s*(\S)/g, '$1/$2')
      .replace(/\\boldsymbol\s*/g, '')
      .replace(/\\boldcdot|\\cdot/g, '·')
      .replace(/\\div/g, '÷')
      .replace(/\\approx/g, '≈')
      .replace(/\\(?:leq|le)\b/g, '≤')
      .replace(/\\(?:geq|ge)\b/g, '≥')
      .replace(/\\neq\b/g, '≠')
      .replace(/\\times/g, '×')
      .replace(/\\text\s*/g, '')
      .replace(/\\%/g, '%')
      .replace(/\\\$/g, '$')
      .replace(/\\left|\\right|\\strut/g, '')
      .replace(/\\,|\\!|\\ /g, '')
      .replace(/[{}]/g, ''),
  );
}

/** IM's lines for prose: no image placeholders, caption markup or table rows (those stay in IM's notes). */
export function proseLines(lines: string[]): { lines: string[]; dropped: boolean } {
  let dropped = false;
  const out = lines
    .map((l) => {
      const c = l
        .replace(/\[image(?:#\d+)?:[^\]]*\]/g, () => ((dropped = true), ''))
        .replace(/Description:\s*<[\s\S]*$/i, () => ((dropped = true), ''))
        .replace(/<\/?[a-z][^>]*>/gi, '')
        .trim();
      if (/^\|.*\|$/.test(c) || /^\|?\s*[-–]+\s*\|/.test(c)) {
        dropped = true;
        return '';
      }
      return c;
    })
    .filter(Boolean);
  return { lines: out, dropped };
}

/** IM's support text without its "Speaking, Reading: MLR8 Discussion Supports." opening: the chip names the routine. */
export const supportBody = (text: string) =>
  text.replace(/^[A-Z][A-Za-z, ]*?: (?:This activity uses )?MLR ?\d\s*:?\s*[A-Z][^.]*?\.\s*/, '');

/** "Alone: 5 minutes…; Pairs: two rounds…, then a whole-class share" → "Alone, then pairs, then whole class". */
export function groupingShort(g?: string): string {
  if (!g || /^Not set/i.test(g)) return '';
  const seen: { at: number; word: string }[] = [];
  const find = (re: RegExp, word: string) => {
    const m = re.exec(g);
    if (m && !seen.some((x) => x.word === word)) seen.push({ at: m.index, word });
  };
  find(/\balone\b/i, 'alone');
  find(/\bpairs?\b|\bpartners?\b/i, 'pairs');
  find(/\bgroups?\b/i, 'groups');
  find(/\bwhole[- ]class\b|\bclass discussion\b|\bthe class\b/i, 'whole class');
  const words = seen.sort((a, b) => a.at - b.at).map((x) => x.word);
  if (!words.length) return g.split(/[:.(]/)[0].trim();
  const out = words.join(', then ');
  return out[0].toUpperCase() + out.slice(1);
}
const t = (x: string | null | undefined) => (x ? plainMath(x) : '');
const ts = (xs: (string | null | undefined)[] | null | undefined) => (xs ?? []).filter(Boolean).map((x) => plainMath(x as string));

/** "MLR1: Stronger and Clearer Each Time" → { number: 1, name }. */
function mlrOf(routine: string): MlrRef | undefined {
  const m = routine.match(/^MLR\s?(\d)\s*:\s*(.+)$/);
  return m ? { number: Number(m[1]) as MlrNumber, name: m[2].trim() } : undefined;
}

const SLOT_FUNCTION: Record<string, string> = { 'warm-up': 'Warm-up', activity: 'Activity', optional: 'Optional activity', 'cool-down': 'Cool-down' };
const isLanguage = (s: string) => /^language\b/i.test(s.trim());

export function u3ToCollab(lesson: U3Lesson, plan: PlanLesson, v13: V13Lesson | null, match: CollabMatch | null = null): LessonData {
  const { im, premo } = lesson;
  const [grade, unit, num] = im.code.split('.');
  const actPlan = (id: string) => plan.activities.find((a) => a.id === id);
  const actV = (id: string) => v13?.activities[id];

  // PlanApp's premoPairs: v1.3.0's pairs, else v1.2.0's lists where the counts match.
  const pairs = (id: string): { error: string; bpq: string; response: string | null }[] => {
    const v = actV(id);
    if (v?.pairs.length) return v.pairs.map((p, i) => ({ ...p, response: v.responses[i] ?? null }));
    const pa = actPlan(id);
    if (!pa || pa.misconceptions.length !== pa.backPocket.length) return [];
    return pa.misconceptions.map((e, i) => ({ error: e, bpq: pa.backPocket[i], response: null }));
  };
  const strategies = (id: string) => (actV(id)?.strategies.length ? actV(id)!.strategies : actPlan(id)?.strategies ?? []);

  const activities: Activity[] = im.activities.map((a) => {
    const v = actV(a.id);
    const isCrux = a.id === premo.crux;
    const mlr = a.routines.map(mlrOf).find(Boolean);
    return {
      id: a.id,
      title: plainMath(a.title),
      function: (SLOT_FUNCTION[a.slot] ?? 'Activity') as ActivityFunction,
      // Empty where IM prints no time (6.5.15): the tools show nothing then.
      duration: a.minutes == null ? '' : `${a.minutes} min`,
      grouping: groupingShort(actPlan(a.id)?.grouping),
      language_demand: undefined as unknown as Activity['language_demand'],
      function_summary: t(premo.watchFor[a.id]),
      learning_target: t(v?.stamp),
      synthesis_prompt: t(v?.synthesis?.prompts[0] ?? a.synthesis[0]),
      is_crux: isCrux,
      friction_points: pairs(a.id).map((p) => ({
        description: t(p.error),
        type: isLanguage(p.error) ? ('language-math' as const) : ('math' as const),
        ...(isLanguage(p.error) && mlr ? { mlr } : {}),
      })),
      success_signals: ts(strategies(a.id)),
      teacher_moves: pairs(a.id).map((p) => ({ text: t(p.bpq) })),
      causal_link: null,
      extension: a.extension ? ts(proseLines(a.extension.task).lines).join('\n') || null : null,
    };
  });
  // As Prep counts it: optional activities aren't in the lesson's time.
  const totalMinutes =
    im.activities.filter((a) => a.slot !== 'optional').reduce((n, a) => n + Number(a.minutes || 0), 0) + Number(v13?.coolDown.minutes ?? im.coolDown.minutes ?? 0);
  const optionalMinutes = im.activities.filter((a) => a.slot === 'optional').reduce((n, a) => n + Number(a.minutes || 0), 0);

  // ---- Thinking and Moves: Prep's lists, with the matched Premo moments and patterns attached.
  const momentOf = (id: string | null) => (id ? premo.moments.find((m) => m.id === id) ?? null : null);
  const patternOf = (i: number | null) => (i === null ? null : premo.patterns[i] ?? null);
  const PATTERN_TYPE: Record<string, ThinkingPattern['type']> = { error: 'misconception', almost: 'partial', build: 'on-track', stretch: 'extension', language: 'language-math' };
  const SCENARIO_OF_PATTERN: Record<string, ScenarioType> = { error: 'common-error', almost: 'partial-understanding', language: 'common-error', build: 'on-track', stretch: 'productive-insight' };
  const SCENARIO_OF_MOMENT: Record<string, ScenarioType> = {
    'student-thinking': 'partial-understanding',
    'im-misconception': 'common-error',
    language: 'common-error',
    'routine-breakdown': 'routine-breakdown',
    'run-routine': 'run-routine',
    'teacher-move': 'run-routine',
    'which-work-first': 'which-work-first',
  };
  const why = (p: { why: string; shows: string } | null) => (p ? t(`${p.why} ${p.shows}`) : '');
  const byBand = (m: ReturnType<typeof momentOf>): DecisionScenario['proficiency_moves'] => {
    if (!m?.byBand) return null;
    const one = (b: 'emerging' | 'developing' | 'expanding'): TeacherMove => {
      const x = m.byBand![b];
      return { move: t(x.move), say: x.say ? t(x.say) : null, nonverbal: x.nonverbal ? t(x.nonverbal) : null, avoid: t(m.dont) };
    };
    return { emerging: one('emerging'), developing: one('developing'), expanding: one('expanding') };
  };
  const mlrOfMoment = (m: ReturnType<typeof momentOf>) => (m?.routine ? mlrOf(m.routine) : undefined);
  // Which part of IM's notes a moment rests on, for Collab's "IM's notes" button in Moves.
  const norm = (x: string) => x.replace(/\\\(|\\\)/g, '').replace(/[“”"’']/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const imSectionOf = (m: ReturnType<typeof momentOf>, lang: boolean, activityId?: string): DecisionScenario['im_section'] => {
    const a = im.activities.find((x) => x.id === (m?.activityId ?? activityId));
    // IM's English-learner supports, or, where IM gives the activity none, its launch (where IM sets up its own routine).
    if (lang) return !a || a.ell.length ? 'supports' : 'launch';
    // The section that holds the IM sentence the moment rests on.
    if (a && m?.evidence) {
      const ev = norm(m.evidence).slice(0, 60);
      const has = (lines: string[] | null | undefined) => !!lines?.some((l) => norm(l).includes(ev));
      if (has(a.misconceptions)) return 'misconceptions';
      if (has(a.synthesis)) return 'synthesis';
      if (has(a.launch)) return 'launch';
      if (has(a.response)) return 'response';
      if (has(a.task)) return 'task';
      if (has(a.narrative)) return 'purpose';
      if (a.ell.some((e) => norm(e.text).includes(ev))) return 'supports';
    }
    // No moment: Prep's misconception sits beside IM's list where IM has one, else IM's purpose.
    if (!m) return a?.misconceptions.length ? 'misconceptions' : 'purpose';
    switch (m?.kind) {
      case 'im-misconception':
        return 'misconceptions';
      case 'which-work-first':
        return 'synthesis';
      case 'run-routine':
      case 'routine-breakdown':
      case 'teacher-move':
        return 'launch';
      case 'student-thinking':
        return 'response';
      default:
        return m ? 'response' : 'misconceptions';
    }
  };

  // Without a match file, nothing is linked to Prep's lists, so every Premo moment and pattern
  // of the activity shows as "More to watch for" (R5), instead of being left out.
  const moreOf = (id: string) =>
    match?.activities[id]?.more ?? {
      moments: premo.moments.filter((m) => m.activityId === id).map((m) => m.id),
      patterns: premo.patterns.map((p, i) => (p.activityId === id ? i : -1)).filter((i) => i >= 0),
    };

  const thinking: AnticipatedThinkingActivity[] = im.activities.map((a) => {
    const mt = match?.activities[a.id];
    const ps = pairs(a.id);
    const ss = strategies(a.id);
    const patterns: ThinkingPattern[] = [
      ...ps.map((p, i): ThinkingPattern => {
        const hit = mt?.matches.find((x) => x.pair === i);
        const pat = patternOf(hit?.pattern ?? null);
        const mom = momentOf(hit?.moment ?? null);
        const lang = isLanguage(p.error) || pat?.type === 'language';
        // A second pattern for the same thinking, e.g. "only the cans" and "only the price".
        const also = (hit?.also ?? []).map((n) => premo.patterns[n]).filter(Boolean).map((x) => t(`Also: “${x.says.replace(/^“|”$/g, '')}” ${x.why} ${x.shows}`));
        return {
          label: t(p.error),
          // Prep lists it as a misconception: never label it on track, even when the matched
          // pattern is a correct but slow approach (e.g. drawing every tick mark).
          type: pat ? (pat.type === 'build' || pat.type === 'stretch' ? 'partial' : PATTERN_TYPE[pat.type]) : lang ? 'language-math' : 'misconception',
          frequency: undefined as unknown as ThinkingPattern['frequency'],
          description: [pat ? why(pat) : t(mom?.means), ...also].filter(Boolean).join(' '),
          move: t(p.bpq),
          is_mll_specific: lang,
          ...(lang && mlrOfMoment(mom) ? { mlr: mlrOfMoment(mom) } : {}),
        };
      }),
      ...ss.map((s, i): ThinkingPattern => {
        const pat = patternOf(mt?.strategies.find((x) => x.strategy === i)?.pattern ?? null);
        return {
          label: t(s),
          // Prep lists it as a strategy: on track, or an extension for a stretch pattern. An
          // "almost" pattern beside it (IM's "less efficient" strategy) doesn't make it partial.
          type: pat?.type === 'stretch' ? 'extension' : 'on-track',
          frequency: undefined as unknown as ThinkingPattern['frequency'],
          description: why(pat),
          move: '',
          is_mll_specific: false,
        };
      }),
      ...moreOf(a.id).patterns.map((n): ThinkingPattern => {
        const pat = premo.patterns[n];
        return {
          label: t(pat.says),
          type: PATTERN_TYPE[pat.type] ?? 'partial',
          frequency: undefined as unknown as ThinkingPattern['frequency'],
          description: why(pat),
          move: '',
          is_mll_specific: pat.type === 'language',
          more: true,
        };
      }),
    ];
    return {
      activity_id: a.id,
      patterns,
      sentence_frames: a.id === premo.crux ? ts(v13?.frames.length ? v13.frames : plan.crux.release.byBand.developing.supports ?? []).map((frame) => ({ frame })) : [],
      questions_to_listen_for: [],
    };
  });

  const moves: DecisionGuideActivity[] = im.activities.map((a) => {
    const mt = match?.activities[a.id];
    const matched: DecisionScenario[] = pairs(a.id).map((p, i) => {
      const hit = mt?.matches.find((x) => x.pair === i);
      const pat = patternOf(hit?.pattern ?? null);
      const mom = momentOf(hit?.moment ?? null);
      const lang = isLanguage(p.error) || pat?.type === 'language' || mom?.kind === 'language';
      return {
        scenario_type: pat ? (pat.type === 'build' || pat.type === 'stretch' ? 'partial-understanding' : SCENARIO_OF_PATTERN[pat.type]) : 'common-error',
        label: t(p.error),
        interpretation: t(mom?.means),
        is_mll: lang,
        // Prep's response is the move; its question is the say line, unless the move already says it.
        flat_move: {
          move: t(p.response ?? p.bpq),
          say: p.response && !norm(p.response).includes(norm(p.bpq).slice(0, 60)) ? t(p.bpq) : null,
          nonverbal: null,
          avoid: t(mom?.dont),
        },
        proficiency_moves: byBand(mom),
        mll_framework_note: null,
        ...(mlrOfMoment(mom) ? { mlr: mlrOfMoment(mom) } : {}),
        im_section: imSectionOf(mom, lang, a.id),
      };
    });
    const extra: DecisionScenario[] = moreOf(a.id).moments
      .map((id) => momentOf(id))
      .filter((m): m is NonNullable<typeof m> => !!m)
      .map((m) => ({
        scenario_type: SCENARIO_OF_MOMENT[m.kind] ?? 'partial-understanding',
        label: t(m.see),
        interpretation: t(m.means),
        is_mll: m.kind === 'language',
        flat_move: { move: m.say ? t(`Say: “${m.say}”`) : '', say: null, nonverbal: null, avoid: t(m.dont) },
        proficiency_moves: byBand(m),
        mll_framework_note: null,
        ...(mlrOfMoment(m) ? { mlr: mlrOfMoment(m) } : {}),
        more: true,
        im_section: imSectionOf(m, m.kind === 'language'),
      }));
    return { activity_id: a.id, scenarios: [...matched, ...extra] };
  });

  const mlrs: MlrInferenceActivity[] = im.activities.map((a) => ({
    activity_id: a.id,
    lesson_outcome: t(actV(a.id)?.stamp),
    mlrs: a.routines
      .map(mlrOf)
      .filter((m): m is MlrRef => !!m)
      .map((m) => ({ number: m.number, name: m.name, why_here: '' })),
  }));

  // Language: the crux carries the authored by-level content; other activities have none.
  const elsf: ELSFInferenceActivity[] = premo.cruxLanguage
    ? [
        {
          activity_id: premo.crux,
          learner_profile: (['emerging', 'developing', 'expanding'] as const)
            .filter((b) => premo.cruxLanguage.byBand?.[b])
            .map((b) => {
              const x = premo.cruxLanguage.byBand[b] as { does?: string; reaching?: string };
              return { band: b, discourse_does: t(x.does), discourse_reaching: t(x.reaching), sentence_does: '', sentence_reaching: '', word_does: '', word_reaching: '' };
            }),
          language_demands: { receptive: '', productive: '', interactive: '', everyday_to_academic_bridge: '', elsf_guidelines_applied: [] },
          functional_language: { language_functions: [], example_phrases: ts(v13?.frames ?? []), l1_bridge: null, elsf_guidelines_applied: [] },
        },
      ]
    : [];

  const band = (b: 'emerging' | 'developing' | 'expanding') => {
    const x = plan.crux.release.byBand[b];
    return { text: ts([...(x.supports ?? [x.frame]), x.nonverbal ? `Without words: ${x.nonverbal}` : null]).join('\n') };
  };

  const wristband: WristbandActivity[] = im.activities.map((a) => ({
    activity_id: a.id,
    tiles: pairs(a.id).map((p) => ({
      observation_short: t(p.error),
      friction_type: isLanguage(p.error) ? ('language-math' as const) : ('math' as const),
      move_short: t(p.bpq),
      is_crux_moment: a.id === premo.crux,
    })),
    synthesis_short: t(actV(a.id)?.stamp),
  }));

  const levelBand = (b: 'emerging' | 'developing' | 'expanding') => {
    const x = plan.crux.release.byBand[b] as { supports?: string[]; frame?: string; bank?: string[]; stretch?: string; nonverbal?: string };
    return {
      supports: x.supports ? ts(x.supports) : undefined,
      frame: x.frame ? t(x.frame) : undefined,
      bank: x.bank,
      stretch: x.stretch ? t(x.stretch) : undefined,
      nonverbal: x.nonverbal ? t(x.nonverbal) : undefined,
    };
  };

  const synthesis = v13?.lessonSynthesis.length ? v13.lessonSynthesis : im.lessonSynthesis;

  return {
    meta: { grade, unit, lesson_number: num, lesson_title: plainMath(im.title), total_time: totalMinutes || optionalMinutes ? `${totalMinutes} min${optionalMinutes ? ` (+${optionalMinutes} optional)` : ''}` : '' },
    arc_statement: t(plan.story),
    // The tools print "By the end of the lesson, students can …", so drop the goal's own subject.
    destination: t(premo.goal).replace(/^Students (will )?/, ''),
    key_vocabulary: [...im.vocabulary.productive, ...im.vocabulary.receptive].map((term) => ({ term, definition: '' })),
    activities,
    adaptation_guardrails: {
      mathematical_purpose: t(premo.goal),
      safe_to_change: premo.cuts.map((c) => t(`${c.activityId}: ${c.note}`)),
      do_not_remove: premo.neverCut.map((text) => ({ text: t(text) })),
      rigor_check: t(premo.rigorCheck),
      by_proficiency: { emerging: band('emerging'), developing: band('developing'), expanding: band('expanding') },
    },
    anticipated_thinking: { orientation: t(premo.cruxWhy), activities: thinking },
    decision_guide: { activities: moves },
    elsf_inference: { activities: elsf },
    mlr_inference: { activities: mlrs },
    // 6.7.19 and 7.6.23: IM gives no lesson synthesis. Without a prompt the close card vanished and the
    // page just stopped, so say so and close on Premo's own check (from the plan, marked as not IM's).
    lesson_synthesis: synthesis.length
      ? { prompt: ts(proseLines(synthesis).lines).join(' '), builds_on: [], from_im: true, im_omitted: proseLines(synthesis).dropped }
      : { prompt: `IM has no lesson synthesis for this lesson. Close with Premo’s check: ${t(plan.lessonSynthesis.check.question)}`, builds_on: [], from_im: false, im_omitted: false },
    language_notes: im.activities.map((a) => ({
      activity_id: a.id,
      barriers: ts(actPlan(a.id)?.barriers ?? []),
      im: a.ell.map((e) => ({ routine: e.routine ? e.routine.replace(/^MLR(\d)/, 'MLR $1') : null, ...(mlrOf(e.routine ?? '') ? { mlr: mlrOf(e.routine) } : {}), text: t(supportBody(e.text)) })),
    })),
    level_supports: {
      activity_id: premo.crux,
      bands: { emerging: levelBand('emerging'), developing: levelBand('developing'), expanding: levelBand('expanding') },
    },
    wristband: {
      arc_one_line: t(plan.story),
      preflight: ts(premo.beforeClass),
      top_signals: [],
      top_frictions: pairs(premo.crux).map((p) => t(p.error)),
      activities: wristband,
      mlr_legend: [],
      lesson_synthesis_short: '',
    },
  };
}
