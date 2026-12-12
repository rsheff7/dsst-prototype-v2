'use client';

import Link from 'next/link';
import type { Unit } from '@/lib/u3/types';
import { IMLines, MathText, noteFor } from '@/components/u3/MathText';
import s from '@/components/u3/u3.module.css';
import { ImCredit, PilotBanner } from '@/components/u3/U3Notice';

const useLabel = (u: { use: string; heading?: string }) => u.heading ?? u.use.charAt(0).toUpperCase() + u.use.slice(1);

/**
 * Unit 3 at a glance: where each lesson sits, what to check before the unit,
 * and how the language grows. IM's words throughout, as IM wrote them.
 * Shared by the reviewed prep (/u3) and the planning view (/plan): only where a
 * built lesson links, and what its link says, differ.
 */
export default function UnitView({
  lessons,
  hrefBase,
  go,
  foldLanguage = false,
  opens = 'a prep for the night before',
  unit: UNIT,
}: {
  lessons: string[];
  /** Where a built lesson links: `${hrefBase}/${code}`. A string, so a server page can pass it. */
  hrefBase: string;
  go: string;
  /** Show "How the language grows" as a closed accordion (the planning view). */
  foldLanguage?: boolean;
  /** What each lesson link opens, for the line under the title. */
  opens?: string;
  /** The unit to show. Passed in, so this component doesn't pull every unit's content into the browser. */
  unit: Unit;
}) {
  // Only this unit's lessons: callers may pass every unit's built lessons.
  lessons = lessons.filter((c) => c in UNIT.lessonTitles);
  const built = new Set(lessons);
  const builtTerms = lessons.map((c) => [c, UNIT.terminology[c]] as const).filter(([, t]) => t);
  const languageGrows = (
    <>
        <p className={s.muted}>
          What IM expects students to do with language across the unit (the lessons not built yet are grayed), and the new
          words in each built lesson: words students should say or write, and words they only need to understand.
        </p>
        {UNIT.languageProgression.map((u) => (
          <div key={u.use}>
            <b>{useLabel(u)}</b>
            <ul style={{ margin: '4px 0 0', paddingLeft: 18 }}>
              {u.items.map((i) => (
                <li key={i.text} className={i.lessons.some((c) => built.has(c)) ? undefined : s.muted}>
                  {i.text}
                  {noteFor(i.text) && <span className={s.correction}> Note: {noteFor(i.text)}</span>}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {builtTerms.map(([c, t]) => (
          <div key={c} style={{ display: 'grid', gap: 4 }}>
            <span className={s.code}>{c}</span>
            <div className={s.chips}>
              {t.productive.length + t.receptive.length === 0 && <span className={s.muted}>No new words.</span>}
              {t.productive.map((w) => (
                <span key={w} className={`${s.chip} ${s.chipProduce}`}>
                  say it: {w}
                </span>
              ))}
              {t.receptive.map((w) => (
                <span key={w} className={s.chip}>
                  understand it: {w}
                </span>
              ))}
            </div>
          </div>
        ))}
    </>
  );
  return (
    <main className={s.unit}>
      <PilotBanner />
      <header style={{ display: 'grid', gap: 6 }}>
        {/* Back to the welcome page, where the tool, grade and unit are chosen (and remembered). */}
        <Link href="/" className={s.back}>
          ← Change unit
        </Link>
        <span className={s.eyebrow}>Grade {UNIT.code.split('.')[0]} · Unit {UNIT.code.split('.')[1]} · IM 6–8 Math</span>
        <h1>{UNIT.title}</h1>
        <p className={s.muted}>
          {lessons.length} of {Object.keys(UNIT.lessonTitles).length} lessons built so far. Each opens {opens}.
        </p>
      </header>

      {UNIT.sections.map((sec) => (
        <section key={sec.title} className={s.section}>
          {/* MathText: 7.6's headings carry IM's $px+q=r$, which would otherwise read as plain letters. */}
          <h2>
            <MathText>{sec.title}</MathText>
          </h2>
          {sec.lessons.map((c) =>
            built.has(c) ? (
              <Link key={c} href={`${hrefBase}/${c}`} className={s.lesson}>
                <span className={s.code}>{c}</span>
                <span>{UNIT.lessonTitles[c]}</span>
                <span className={s.go}>{go}</span>
              </Link>
            ) : (
              <div key={c} className={`${s.lesson} ${s.lessonOff}`}>
                <span className={s.code}>{c}</span>
                <span>{UNIT.lessonTitles[c]}</span>
                <span className={s.muted} style={{ fontSize: 12 }}>
                  Not built yet
                </span>
              </div>
            ),
          )}
        </section>
      ))}

      <section className={s.card}>
        <h2>Before the unit</h2>
        <p className={s.muted}>
          IM’s Check Your Readiness is a short pre-test to give before the unit starts. These are its items that point to the
          lessons built here, with what IM says to do if most students struggle.
        </p>
        {/* In the order a teacher meets them: by the lesson that first needs each item, then IM's item number. */}
        {[...UNIT.readinessCheck]
          .sort((x, y) => Number(x.firstIn.split('.')[2]) - Number(y.firstIn.split('.')[2]) || x.item - y.item)
          .map((r) => (
          <details key={r.item}>
            <summary>
              Item {r.item} · first needed in {r.firstIn}
            </summary>
            <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
              {/* IMLines, so IM's figures (7.7 Item 7, 7.8 Item 1) show as figures or their descriptions, not raw "[image: …]". */}
              <IMLines lines={r.task} />
              {r.note.map((n, i) => (
                <p key={i} className={s.muted}>
                  <MathText>{n}</MathText>
                </p>
              ))}
              <p>
                <b>If most students struggle:</b> <MathText>{r.move.replace(/^If most students struggle with this item, /, '')}</MathText>
              </p>
            </div>
          </details>
        ))}
      </section>

      {foldLanguage ? (
        <details className={s.card}>
          <summary>
            <h2 style={{ display: 'inline' }}>How the language grows</h2>
          </summary>
          {languageGrows}
        </details>
      ) : (
        <section className={s.card}>
          <h2>How the language grows</h2>
          {languageGrows}
        </section>
      )}

      <details className={s.card}>
        <summary>IM’s unit narrative</summary>
        <IMLines lines={UNIT.narrative} />
      </details>
      <ImCredit unit={UNIT.code} />
    </main>
  );
}
