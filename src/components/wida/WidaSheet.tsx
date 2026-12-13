"use client";

import type { WidaLevel } from "@/lib/eld/types";
import { LEVELS, levelName } from "@/lib/prep/levelTiers";
import { Sheet, SheetTop, cx } from "@/components/prep/parts";
import s from "@/components/prep/prep.module.css";
import w from "./wida.module.css";

/** "Level 2 · Emerging". */
export const levelChip = (l: WidaLevel) =>
  `Level ${levelName(l).replace(/^\d+ · /, `${l} · `)}`;

/**
 * The one WIDA level picker, used by Premo Prep and Premo Collab so the choice works the same in
 * both: any of Levels 1–6, the same words, the same rule for how supports are written.
 */
export default function WidaSheet({
  levels,
  onToggle,
  onClose,
}: {
  levels: readonly WidaLevel[];
  onToggle: (level: WidaLevel) => void;
  onClose: () => void;
}) {
  return (
    <div className={w.scope}>
      <Sheet onClose={onClose}>
        <SheetTop eyebrow="Your class’s WIDA levels" onClose={onClose} />
        <p className={cx(s.muted, s.small, w.body)}>
          Select WIDA levels for your class. Supports are written for Levels
          1–2, 3–4 and 5–6. Within each pair, the higher level gets less help
          and a stretch.
        </p>
        <div className={s.chips}>
          {LEVELS.map((l) => (
            <button
              key={l}
              type="button"
              className={s.chip}
              aria-pressed={levels.includes(l)}
              onClick={() => onToggle(l)}
            >
              {levelChip(l)}
            </button>
          ))}
        </div>
        <button type="button" className={s.btn} onClick={onClose}>
          Done
        </button>
      </Sheet>
    </div>
  );
}

/** Collab's opener for the picker: "WIDA  2 · 4", or "Select levels". Prep's sits in its lesson card. */
export function WidaButton({
  levels,
  onClick,
}: {
  levels: readonly WidaLevel[];
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={w.trigger}
      onClick={onClick}
      aria-label="Your class’s WIDA levels"
    >
      <span className={w.label}>WIDA</span>
      <span className={w.value}>
        {levels.length ? levels.join(" · ") : "Select levels"}
      </span>
    </button>
  );
}
