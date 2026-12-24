'use client';

import { Fragment, createContext, useContext, useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import s from './u3.module.css';
import corrections from '../../../content/u3/corrections.json';
import { markCell } from '@/lib/u3/marks';
import { superscripts } from '@/lib/u3/toCollab';
export { markCell, type CellMark } from '@/lib/u3/marks';

// IM's own slips, noted under the line rather than changed in it.
const NOTES = (corrections as { notes: { line?: string; prefix?: string; note: string }[] }).notes;
export const noteFor = (l: string) => NOTES.find((n) => (n.line ? n.line === l : !!n.prefix && l.startsWith(n.prefix)))?.note ?? null;

/** Sentences, split only where a sentence ends and the next begins with a capital: "0.4" and "a.m." stay whole. */
export const sentences = (text: string): string[] =>
  text.split(/(?<=[.!?][”’"]?)\s+(?=[A-Z“(])/).map((x) => x.trim()).filter(Boolean);

// IM's image captions carry stray HTML and a dangling "Source." link label.
const tidy = (l: string) => l.replace(/<\/?[a-z][^>]*>/gi, '').replace(/^Description:\s*/, '').replace(/\s*Source\.?$/, '');
// A paragraph this long is split into pairs of sentences so it reads on a phone. Layout only.
const LONG = 60;

/**
 * IM's text carries mathematics as \( … \), the way IM's web pages write it.
 * Unit 3 uses four commands: \frac, \boldcdot, \div and \approx; Unit 6 adds exponents
 * (3^2, shown as 3²), \ell and IM’s fill-in boxes; Grade 7 Unit 6 adds \leq, \geq and \neq. This renders exactly those; anything else shows as written, so nothing is silently lost.
 */
function renderMath(tex: string, key: string): ReactNode {
  const out: ReactNode[] = [];
  let i = 0;
  let k = 0;
  const text = (t: string) =>
    superscripts(
      t
        .replace(/\\boxed\s*\{\s*\\phantom\s*\{[^{}]*\}\s*\}/g, '□')
        .replace(/\\ell\b/g, 'ℓ'),
    )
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
      .replace(/[{}]/g, '');
  const arg = (from: number): [string, number] => {
    // \frac12 is valid TeX for ½: single-character arguments without braces.
    if (tex[from] !== '{') return [tex[from] ?? '', from + 1];
    let depth = 0;
    for (let j = from; j < tex.length; j++) {
      if (tex[j] === '{') depth++;
      else if (tex[j] === '}' && --depth === 0) return [tex.slice(from + 1, j), j + 1];
    }
    return [tex.slice(from + 1), tex.length];
  };
  while (i < tex.length) {
    const f = tex.indexOf('\\frac', i);
    if (f < 0) {
      out.push(text(tex.slice(i)));
      break;
    }
    out.push(text(tex.slice(i, f)));
    const [num, a] = arg(f + 5);
    const [den, b] = arg(a);
    out.push(
      <span key={`${key}-${k++}`} className={s.frac}>
        <span>{renderMath(num, `${key}n${k}`)}</span>
        <span>{renderMath(den, `${key}d${k}`)}</span>
      </span>,
    );
    i = b;
  }
  return out;
}

// A long expression (6.8.10's "(11-7)+(11-9)+…=12") would widen a phone screen if kept on one
// line. It may break only after a top-level =, +, < or > (outside brackets), so each term stays whole.
const BREAK_AFTER = 24;
function mathChunks(tex: string): string[] {
  if (tex.length <= BREAK_AFTER) return [tex];
  const out: string[] = [];
  let depth = 0;
  let from = 0;
  for (let j = 0; j < tex.length; j++) {
    const c = tex[j];
    if (c === '{' || c === '(' || c === '[') depth++;
    else if (c === '}' || c === ')' || c === ']') depth = Math.max(0, depth - 1);
    else if (depth === 0 && /[=+<>]/.test(c) && j > from) {
      let end = j + 1;
      while (tex[end] === ' ') end++;
      out.push(tex.slice(from, end));
      from = end;
      j = end - 1;
    } else if (depth === 0 && tex.startsWith('\\', j)) {
      const cmd = /^\\(leq|geq|le|ge|neq|approx)\b/.exec(tex.slice(j));
      if (cmd && j > from) {
        let end = j + cmd[0].length;
        while (tex[end] === ' ') end++;
        out.push(tex.slice(from, end));
        from = end;
        j = end - 1;
      }
    }
  }
  if (from < tex.length) out.push(tex.slice(from));
  return out.length > 1 ? out : [tex];
}

export function MathText({ children }: { children: string | null | undefined }) {
  if (!children) return null;
  // Some IM lines use $…$ around maths ($\frac14$, and in titles and goals $x+p=q$), and \% outside
  // math: read both. Only $…$ that opens on a command or a letter is maths, so "$5 and $6" stays money.
  const parts = children
    .replace(/(?<![\\\w])\$(?=[a-zA-Z\\])([^$\n]*?\S)\$/g, '\\($1\\)')
    .replace(/(?<![\\\w])\$(\d[^$\s]*[a-zA-Z][^$\s]*)\$/g, '\\($1\\)')
    .replace(/\\\$/g, '$')
    .split(/\\\(|\\\)/)
    .map((p, i) => (i % 2 ? p : p.replace(/\\%/g, '%')));
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          mathChunks(p).length > 1 ? (
            <span key={i} className={s.mathLong}>
              {mathChunks(p).map((c, j) => (
                <Fragment key={j}>
                  {j > 0 && <wbr />}
                  <span className={s.math}>{renderMath(c, `${i}.${j}`)}</span>
                </Fragment>
              ))}
            </span>
          ) : (
            <span key={i} className={s.math}>
              {renderMath(p, String(i))}
            </span>
          )
        ) : (
          p
        ),
      )}
    </>
  );
}

const pairs = (xs: string[]) => xs.reduce<string[]>((out, x, i) => (i % 2 ? [...out.slice(0, -1), `${out[out.length - 1]} ${x}`] : [...out, x]), []);

const cx2 = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

const startsRow = (l: string | undefined) => !!l && /^\|/.test(l.trim());
// IM writes a table's header row without the leading bar, so a "a | b" line
// counts as a row when a row follows it, or when it has three or more cells.
const isRow = (l: string, next?: string) =>
  startsRow(l) || (/ \| /.test(l) && !/[.?!:]$/.test(l.trim()) && (startsRow(next) || l.split(' | ').length > 2));
// Absolute-value bars inside maths (Unit 7's \(|-250|\)) are not cell borders: split
// only on bars outside \( … \).
const cells = (l: string) => {
  const spans: string[] = [];
  const masked = l.trim().replace(/\\\([\s\S]*?\\\)/g, (m) => `\u0000${spans.push(m) - 1}\u0000`);
  return masked
    .replace(/^\|\s?/, '')
    .split(/\s*\|\s*/)
    .map((c) => c.replace(/\u0000(\d+)\u0000/g, (_, i: string) => spans[Number(i)]));
};

/**
 * A run of IM lines as IM prints them: paragraphs, and tables where IM's
 * lines are table rows ("| a | b"). The first row of a run is the header.
 */
/**
 * Lets a teacher fill a table's blank cells (the planning view). Each blank cell's value
 * is kept under `${key}:${table}:${row}:${col}`; filled cells stay as IM printed them.
 */
export interface TableFill {
  key: string;
  values: Record<string, string>;
  onChange: (cell: string, value: string) => void;
  /** IM's response lines; their completed tables are the answer key. */
  answers?: string[] | null;
  /** Mark each filled cell against IM's answer. */
  check?: boolean;
}

// ---------------------------------------------------------------------------
// Marking a filled cell against IM's completed table
// ---------------------------------------------------------------------------

/** IM's tables in a run of lines, as rows of cells, header first. */
function tablesIn(lines: string[] | null | undefined): string[][][] {
  const out: string[][][] = [];
  let cur: string[][] | null = null;
  (lines ?? []).forEach((l, i, all) => {
    if (isRow(l, all[i + 1])) {
      if (!cur) out.push((cur = []));
      cur.push(cells(l));
    } else cur = null;
  });
  return out;
}
const headerKey = (row: string[]) => row.map((c) => c.trim().toLowerCase()).filter(Boolean).join('|');



/**
 * R10: IM's images, by alt text, for the lesson on screen (content/u3/images/6.3.<n>.json, from
 * scripts/u3-images.mjs). Shown from IM's own servers; the alt text and IM's credit stay with each.
 */
export const ImagesCtx = createContext<Record<string, string>>({});
const normAlt = (s: string) => s.replace(/\s+/g, ' ').trim();
function ImFigure({ text }: { text: string }) {
  const images = useContext(ImagesCtx);
  const [failed, setFailed] = useState(false);
  // A wide diagram (a double number line, a tape) keeps readable labels on a phone: it scrolls
  // sideways at a fixed width, and a tap opens it full size.
  const [wide, setWide] = useState(false);
  const [big, setBig] = useState(false);
  const inline = useRef<HTMLImageElement>(null);
  const hintId = useId();
  const close = () => {
    setBig(false);
    inline.current?.focus();
  };
  // While enlarged: Escape closes only the image (not a sheet behind it), and the page behind stays put.
  useEffect(() => {
    if (!big) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setBig(false);
      inline.current?.focus();
    };
    window.addEventListener('keydown', onKey, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey, true);
      document.body.style.overflow = overflow;
    };
  }, [big]);
  // "[image#2: X]" is IM's second figure with alt text X (scripts/u3-extract.mjs numbers them).
  const m = /^\[image(?:#(\d+))?:\s*([\s\S]*?)\]\s*([\s\S]*)$/.exec(text);
  const alt = normAlt(m?.[2] ?? text.replace(/^\[image(?:#\d+)?:\s*|\]$/g, ''));
  const key = alt + (m?.[1] ? `#${m[1]}` : '');
  const src = Object.entries(images).find(([k]) => normAlt(k) === key)?.[1];
  const credit = m?.[3]?.trim();
  const plainAlt = alt.replace(/\\\(|\\\)/g, '');
  if (!src || failed)
    return (
      <p className={s.image}>
        <MathText>{alt}</MathText>
        {credit && (
          <>
            {' '}
            <MathText>{credit}</MathText>
          </>
        )}
      </p>
    );
  return (
    <figure className={s.figure}>
      <div className={cx2(s.figScroll, wide && s.figWide)}>
        {/* eslint-disable-next-line @next/next/no-img-element -- IM's own image host; a tap opens it full size */}
        <img
          ref={inline}
          src={src}
          alt={plainAlt}
          aria-describedby={hintId}
          loading="lazy"
          role="button"
          tabIndex={0}
          onClick={() => setBig(true)}
          onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setBig(true)}
          onError={() => setFailed(true)}
          // Wide and detailed enough that shrinking it to a phone loses the labels.
          onLoad={(e) => setWide(e.currentTarget.naturalWidth / e.currentTarget.naturalHeight >= 1.9 && e.currentTarget.naturalWidth >= 900)}
        />
      </div>
      <figcaption>
        <span className={s.figHint} id={hintId}>
          {wide && <span className={s.figHintPhone}>Scroll sideways, or </span>}
          <span className={wide ? s.figHintRest : undefined}>Tap to enlarge.</span>
        </span>
        {credit && (
          <>
            {' '}
            <MathText>{credit}</MathText>
          </>
        )}
      </figcaption>
      {big &&
        createPortal(
          <div className={s.zoom} role="dialog" aria-modal="true" aria-label="Enlarged image" onClick={close}>
            <button type="button" className={s.zoomClose} onClick={close} autoFocus>
              Close
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element -- as above */}
            <img src={src} alt={plainAlt} onClick={(e) => e.stopPropagation()} />
          </div>,
          document.body,
        )}
    </figure>
  );
}

export function IMLines({ lines, className, fill }: { lines: string[] | null | undefined; className?: string; fill?: TableFill }) {
  if (!lines?.length) return null;
  // The answer key for each of this run's tables: IM's completed table with the same header and rows.
  const answerTables = fill?.answers ? tablesIn(fill.answers) : [];
  const used = new Set<number>();
  let key: string[][] | null = null;
  let tableNo = 0;
  const blocks: (
    | { kind: 'p'; text: string; note: string | null; desc?: boolean }
    | { kind: 'ul'; items: string[] }
    | { kind: 't'; rows: string[][]; notes: string[] }
  )[] = [];
  const clean = lines.filter((l) => !/^\[image: Expand image\]$/.test(l.trim()));
  for (let i = 0; i < clean.length; i++) {
    const l = clean[i];
    if (isRow(l, clean[i + 1])) {
      const last = blocks[blocks.length - 1];
      const note = noteFor(l);
      if (last?.kind === 't') {
        last.rows.push(cells(l));
        if (note) last.notes.push(note);
      } else blocks.push({ kind: 't', rows: [cells(l)], notes: note ? [note] : [] });
    } else {
      let text = tidy(l.replace(/\s*\[image: Expand image\]/g, ''));
      // IM sometimes ends a paragraph with an image caption that the next line repeats in full.
      const inline = /\s*\[image(?:#\d+)?: ([^\]]*)\]$/.exec(text);
      if (inline && !/^\[image(#\d+)?:/.test(text) && clean[i + 1]?.includes(inline[1])) text = text.slice(0, inline.index);
      const last = blocks[blocks.length - 1];
      // Short lines after a line that ends in a colon are IM's list items.
      const listing = last && ((last.kind === 'p' && /:$/.test(last.text)) || last.kind === 'ul');
      // A line that itself ends in a colon opens a new list (7.8.19's two info-gap roles), and Premo's
      // bracketed [diagram: …] and [cards: …] lines are paragraphs, as figures are.
      if (listing && !/^\[(image(#\d+)?|diagram|cards):/.test(text) && !/:$/.test(text) && text.split(/\s+/).length <= 30 && !noteFor(l)) {
        if (last.kind === 'ul') last.items.push(text);
        else blocks.push({ kind: 'ul', items: [text] });
      } else {
        const prev = blocks[blocks.length - 1];
        const desc = /^Description:/.test(l.trim()) && prev?.kind === 'p' && /^\[image(#\d+)?:/.test(prev.text);
// A figure IM repeats as its full-size copy shows once; if the earlier copy is a prefix of this one (e.g. missing the Attribution: caption), promote it.
        if (/^\[image(#\d+)?:/.test(text)) {
          const dup = blocks.slice(-2).find((b) => b.kind === 'p' && b.text === text);
          if (dup) continue;
          const partial = blocks.slice(-2).find((b): b is { kind: 'p'; text: string; note: string | null; desc?: boolean } => b.kind === 'p' && /^\[image(#\d+)?:/.test(b.text) && text.length > b.text.length && text.startsWith(b.text));
          if (partial) { partial.text = text; continue; }
}
        blocks.push({ kind: 'p', text, note: noteFor(l), desc });
      }
    }
}
  return (
    <div className={className ?? s.lines}>
      {blocks.map((b, i) =>
        b.kind === 'ul' ? (
          <ul key={i} className={s.list}>
            {b.items.map((x, j) => (
              <li key={j}>
                <MathText>{x}</MathText>
              </li>
            ))}
          </ul>
        ) : b.kind === 'p' ? (
          <div key={i} className={s.lines}>
          {/^\[image(#\d+)?:/.test(b.text) ? (
            <ImFigure text={b.text} />
          ) : b.desc ? (
            // IM's long description sits under a shown image as its alt; folded so it isn't read twice.
            <details className={s.imgDesc}>
              <summary>Image description</summary>
              <p>
                <MathText>{b.text}</MathText>
              </p>
            </details>
          ) : b.text.split(/\s+/).length > LONG ? (
            pairs(sentences(b.text)).map((x, j) => (
              <p key={j}>
                <MathText>{x}</MathText>
              </p>
            ))
          ) : (
            <p key={i}>
              <MathText>{b.text}</MathText>
            </p>
          )}
          {b.note && <p className={s.correction}>Note: {b.note}</p>}
          </div>
        ) : (
          <div key={i} className={s.tableWrap}>
            {(() => {
              // Pick IM's completed table once per task table, in order.
              tableNo = blocks.slice(0, i).filter((x) => x.kind === 't').length;
              const k = answerTables.findIndex((x, n) => !used.has(n) && headerKey(x[0]) === headerKey(b.rows[0]) && x.length === b.rows.length);
              if (k >= 0) used.add(k);
              key = k >= 0 ? answerTables[k] : null;
              return null;
            })()}
            <table className={s.table}>
              <thead>
                <tr>
                  {Array.from({ length: Math.max(...b.rows.map((x) => x.length)) }, (_, j) => (
                    <th key={j}>
                      <MathText>{b.rows[0][j] ?? ''}</MathText>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.slice(1).map((r, j) => (
                  <tr key={j}>
                    {Array.from({ length: Math.max(...b.rows.map((x) => x.length)) }, (_, c) => {
                      const blank = !(r[c] ?? '').trim();
                      // Keyed by which table this is, not where it sits among the paragraphs.
                      const cell = `${fill?.key}:${tableNo}:${j}:${c}`;
                      const entry = fill?.values[cell] ?? '';
                      const im = key?.[j + 1]?.[c]?.trim();
                      const mark = fill?.check && blank && entry.trim() && im ? markCell(entry, im) : null;
                      return (
                        <td key={c} className={fill && blank ? cx2(s.fillCell, mark && s[`mark_${mark}`]) : undefined}>
                          {fill && blank ? (
                            <>
                              <input
                                className={s.fillInput}
                                value={entry}
                                aria-label={`${b.rows[0][c] ?? 'value'}, row ${j + 1}`}
                                aria-invalid={mark === 'wrong' || undefined}
                                aria-describedby={mark || (fill.check && im) ? `${cell}-note` : undefined}
                                onChange={(e) => fill.onChange(cell, e.target.value)}
                              />
                              {mark && (
                                <span className={s.markNote} id={`${cell}-note`}>
                                  {mark === 'right' ? '✓' : mark === 'wrong' ? '✗ IM: ' : 'IM: '}
                                  {mark !== 'right' && <MathText>{im}</MathText>}
                                </span>
                              )}
                              {fill.check && !entry.trim() && im && (
                                <span className={s.markNote} id={`${cell}-note`}>
                                  IM: <MathText>{im}</MathText>
                                </span>
                              )}
                            </>
                          ) : (
                            <MathText>{r[c] ?? ''}</MathText>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
            {b.notes.map((n, j) => (
              <p key={j} className={s.correction}>
                Note: {n}
              </p>
            ))}
          </div>
        ),
      )}
    </div>
  );
}
