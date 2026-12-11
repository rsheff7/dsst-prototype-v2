'use client';

/**
 * Submit-then-reveal (v1.3.0): the teacher writes, presses Submit, and Premo's version opens
 * underneath. The teacher's words stay visible and editable. Used by Step 2, Step 3 and
 * cards 4A–4F.
 *
 * Saving (#20): the plan is saved through planStore on Submit, on "Save my work", when a box
 * loses focus, and shortly after typing stops, so text is never lost. The reveal and the
 * input both survive a reload and both print in the planning record.
 *
 * "Show Premo's version" reveals without input, for coaches demonstrating the tool; the
 * reveal record says so (`withInput: false`).
 */
import { useId, useState, type ReactNode } from 'react';
import type { RevealRecord } from '@/types/plan';
import { cx } from '@/components/prep/parts';
import s from '@/components/prep/prep.module.css';
import p from './plan.module.css';

export interface SRField {
  key: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  /** "Use student initials only." under boxes where a teacher might name a student (Kirk's condition). */
  privacy?: boolean;
  rows?: number;
}

export const PRIVACY_HINT = 'Use student initials only.';

export function SRTextarea({ f, onBlur }: { f: SRField; onBlur: () => void }) {
  const id = useId();
  return (
    <div className={s.stack} style={{ gap: 4 }}>
      <label htmlFor={id} className={p.srLabel}>
        {f.label}
      </label>
      <textarea id={id} rows={f.rows ?? 3} value={f.value} placeholder={f.placeholder} onChange={(e) => f.onChange(e.target.value)} onBlur={onBlur} />
      {f.privacy && <span className={cx(s.muted, s.small)}>{PRIVACY_HINT}</span>}
    </div>
  );
}

export default function SubmitReveal({
  fields,
  inputs,
  hasInput,
  revealed,
  onReveal,
  onSave,
  reveal,
  revealTitle = 'Premo’s version',
  submitLabel = 'Submit',
  locked,
  lockedNote,
  afterReveal,
}: {
  /** Labeled text areas. Use `inputs` instead (or as well) for a table. */
  fields?: SRField[];
  inputs?: ReactNode;
  hasInput: boolean;
  revealed?: RevealRecord;
  onReveal: (withInput: boolean) => void;
  /** Flush the plan to storage now. Resolves false when the browser wouldn't store it. */
  onSave: () => Promise<boolean> | void;
  reveal: ReactNode;
  revealTitle?: string;
  submitLabel?: string;
  /** 4C: a read stays locked until the one before it is submitted. */
  locked?: boolean;
  lockedNote?: string;
  /** Shown under the reveal: the teacher's self-check. */
  afterReveal?: ReactNode;
}) {
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [notSaved, setNotSaved] = useState(false);
  const save = async () => {
    const ok = (await onSave()) !== false;
    setNotSaved(!ok);
    setSavedAt(ok ? Date.now() : null);
  };
  if (locked)
    return (
      <div className={cx(s.flat, s.small, s.muted)} aria-disabled="true">
        {lockedNote ?? 'Opens after the one above is submitted.'}
      </div>
    );
  return (
    <div className={s.stack} style={{ gap: 10 }}>
      {fields?.map((f) => <SRTextarea key={f.key} f={f} onBlur={save} />)}
      {inputs}
      {!revealed ? (
        <div className={s.stack} style={{ gap: 6 }}>
          <button
            type="button"
            className={cx(s.btn, s.pri)}
            disabled={!hasInput}
            onClick={() => {
              save();
              onReveal(true);
            }}
          >
            {submitLabel}
          </button>
          <button
            type="button"
            className={p.actLink}
            onClick={() => {
              save();
              onReveal(false);
            }}
          >
            Show Premo’s version
          </button>
        </div>
      ) : (
        <>
          <div className={s.row}>
            <button type="button" className={cx(s.btn, s.sm)} onClick={save}>
              Save my work
            </button>
            {savedAt && !notSaved && <span className={cx(s.muted, s.small)}>Saved</span>}
            {notSaved && <span className={cx(s.small, p.notSaved)}>Not saved on this device</span>}
          </div>
          <section className={cx(s.stack, s.reveal, p.srReveal)} aria-live="polite">
            <span className={s.lab}>
              {revealTitle}
              {!revealed.withInput && <span className={p.srNoInput}> · shown before you wrote yours</span>}
            </span>
            {reveal}
          </section>
          {afterReveal}
        </>
      )}
    </div>
  );
}

/** #23: an explanation card as two folds, Why and How, both closed until tapped (DSST MLR one-pager pattern). */
export function WhyHow({ why, how, title }: { why?: ReactNode; how?: ReactNode; title?: string }) {
  if (!why && !how) return null;
  return (
    <div className={cx(s.stack, p.whyHow)} style={{ gap: 4 }}>
      {title && <span className={s.lab}>{title}</span>}
      {why && (
        <details className={s.more}>
          <summary>Why</summary>
          <div className={s.small}>{why}</div>
        </details>
      )}
      {how && (
        <details className={s.more}>
          <summary>How</summary>
          <div className={s.small}>{how}</div>
        </details>
      )}
    </div>
  );
}
