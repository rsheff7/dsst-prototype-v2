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
 * the same content and the same level-tier rule, for the WIDA level picked in the header.
 * With no level picked, all three bands show.
 */
export default function LevelSupports({ data, level, compact = false }: { data: LevelSupportsData; level: WidaLevel | null; compact?: boolean }) {
  const bands = level ? BANDS.filter((b) => b === bandForLevel(level)) : [...BANDS];
  const tier = level ? tierOf(level) : null;
  return (
    <div className="space-y-3">
      {!level && (
        <p className="text-[0.8rem] text-ink-muted">Select a WIDA level in the header to see the supports for that level. All levels show until you do.</p>
      )}
      <div className={compact ? 'space-y-3' : 'grid gap-3 md:grid-cols-3'}>
        {bands.map((b) => {
          const x = data.bands[b];
          const sup = x.supports?.length ? x.supports : x.frame ? [x.frame] : [];
          return (
            <div key={b} className="rounded-xl border border-line bg-card px-4 py-3 space-y-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-adapt">{level ? `Level ${levelName(level)}` : BAND_LEVELS[b]}</p>
              {tier && <p className="text-[0.75rem] text-ink-muted">{TIER_WORDS[tier].frame}:</p>}
              {sup.map((f, i) => (
                <p key={i} className="rounded-md bg-surface px-3 py-2 text-[0.85rem] text-ink leading-snug">
                  {f}
                </p>
              ))}
              {x.bank && x.bank.length > 0 && (
                <p className="text-[0.8rem] text-ink-muted">
                  <b>Word bank:</b> {x.bank.join(' · ')}
                </p>
              )}
              {tier !== 'lower' && x.stretch && (
                <p className="text-[0.8rem] text-ink-muted">
                  <b>Stretch:</b> {x.stretch}
                </p>
              )}
              {x.nonverbal && (
                <p className="text-[0.8rem] text-ink-muted">
                  <b>{tier ? TIER_WORDS[tier].nonverbal : 'Without words'}:</b> {x.nonverbal}
                </p>
              )}
              <p className="text-[0.75rem] text-ink-faint">{HOME[tier ?? 'lower']}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
