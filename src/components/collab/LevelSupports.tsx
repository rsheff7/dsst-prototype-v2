'use client';

import type { LevelSupports as LevelSupportsData } from '@/lib/types';
import type { WidaLevel } from '@/lib/eld';
import { bandForLevel } from '@/lib/eld';
import { HOME_FALLBACK, HOME_FIRST, TIER_WORDS, tierOf, levelName } from '@/lib/prep/levelTiers';

const BANDS = ['emerging', 'developing', 'expanding'] as const;
const BAND_LEVELS = { emerging: 'Levels 1–2', developing: 'Levels 3–4', expanding: 'Levels 5–6' } as const;
const HOME = { lower: HOME_FIRST, higher: HOME_FALLBACK } as const;

/**
 * The crux's language supports by level, as Premo Prep shows them (PlanApp's supportsByLevel):
 * the same content and the same level-tier rule, for the WIDA levels picked in the header.
 * With none picked, all three bands show.
 */
export default function LevelSupports({ data, levels, compact = false }: { data: LevelSupportsData; levels: WidaLevel[]; compact?: boolean }) {
  // PlanApp's supportsByLevel: the bands the picked levels fall in; a band's tier comes from its lowest picked level.
  const bands = levels.length ? BANDS.filter((b) => levels.some((l) => bandForLevel(l) === b)) : [...BANDS];
  return (
    <div className="space-y-3">
      {!levels.length && (
        <p className="text-[13.5px] text-ink-muted">Select WIDA levels in the header to see the supports for your students. All levels show until you do.</p>
      )}
      <div className={compact || bands.length === 1 ? 'space-y-3' : bands.length === 2 ? 'grid gap-3 md:grid-cols-2' : 'grid gap-3 md:grid-cols-3'}>
        {bands.map((b) => {
          const x = data.bands[b];
          const ls = levels.filter((l) => bandForLevel(l) === b);
          const tier = ls.length ? tierOf(Math.min(...ls) as WidaLevel) : null;
          const sup = x.supports?.length ? x.supports : x.frame ? [x.frame] : [];
          return (
            <div key={b} className="rounded-xl border border-line bg-card px-4 py-3 space-y-2">
              <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-ink-muted">{ls.length === 1 ? `Level ${levelName(ls[0])}` : ls.length ? `Levels ${ls.slice(0, -1).join(', ')} and ${ls[ls.length - 1]}` : BAND_LEVELS[b]}</p>
              {tier && <p className="text-[12px] text-ink-muted font-semibold">{TIER_WORDS[tier].frame}:</p>}
              {sup.map((f, i) => (
                <p key={i} className="rounded-md bg-surface px-3 py-2 text-[14px] text-ink leading-snug">
                  {f}
                </p>
              ))}
              {x.bank && x.bank.length > 0 && (
                <p className="text-[13.5px] text-ink-muted">
                  <b>Word bank:</b> {x.bank.join(' · ')}
                </p>
              )}
              {tier !== 'lower' && x.stretch && (
                <p className="text-[13.5px] text-ink-muted">
                  <b>Stretch:</b> {x.stretch}
                </p>
              )}
              {x.nonverbal && (
                <p className="text-[13.5px] text-ink-muted">
                  <b>{tier ? TIER_WORDS[tier].nonverbal : 'Without words'}:</b> {x.nonverbal}
                </p>
              )}
              <p className="text-[12px] text-ink-muted font-semibold">{HOME[tier ?? 'lower']}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
