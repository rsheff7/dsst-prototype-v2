'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { VERSION_FULL } from '@/lib/version';
import s from './welcome.module.css';

/**
 * The welcome page (approved mockup, Dec 12, 2026): choose Premo Prep or Premo Collab, then a
 * grade and a unit. Grade and unit appear once a tool is chosen. The last choice is remembered
 * in this browser only (localStorage), like the rest of the app's saved progress.
 */

export type WelcomeUnit = { code: string; title: string; lessons: number };

type Tool = 'prep' | 'collab';
const TOOLS: { id: Tool; label: string; who: string; about: string; path: string }[] = [
  {
    id: 'prep',
    label: 'Premo Prep',
    who: 'On your own',
    about: 'Plan tomorrow’s lesson step by step: what students will find hard, and what to say when they do.',
    path: '/plan',
  },
  {
    id: 'collab',
    label: 'Premo Collab',
    who: 'With your coach',
    about: 'Teacher and coach go through a lesson together, using the same lesson content as Prep.',
    path: '/collab',
  },
];
const KEY = 'premo.welcome.v1';

function PrepIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="3.5" width="14" height="17" rx="2" />
      <path d="M9 8.5h6M9 12h6M9 15.5h3.5" />
    </svg>
  );
}
function CollabIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="3" />
      <circle cx="16" cy="9.5" r="2.5" />
      <path d="M3.5 19c.6-3 2.6-4.8 5-4.8s4.4 1.8 5 4.8M14.5 14.6c2.6-.4 4.9 1.1 5.6 4.4" />
    </svg>
  );
}
function InfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 11v6M12 7.5v.01" />
    </svg>
  );
}

export default function Welcome({ units }: { units: WelcomeUnit[] }) {
  const grades = [...new Set(units.map((u) => u.code.split('.')[0]))].sort();
  const [tool, setTool] = useState<Tool | null>(null);
  const [grade, setGrade] = useState(grades[0] ?? '6');
  const [unit, setUnit] = useState<string | null>(null);
  const [info, setInfo] = useState<Tool | null>(null);

  // Start from the last choice made in this browser, if its unit is still offered.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
      if (!saved) return;
      if (saved.tool === 'prep' || saved.tool === 'collab') setTool(saved.tool);
      if (units.some((u) => u.code === saved.unit)) {
        setGrade(saved.unit.split('.')[0]);
        setUnit(saved.unit);
      } else if (typeof saved.grade === 'string' && grades.includes(saved.grade)) {
        // A grade picked without a unit yet.
        setGrade(saved.grade);
      }
    } catch {
      /* nothing saved, or saved by an older version */
    }
  }, [units]);

  const chosen = TOOLS.find((t) => t.id === tool);
  const picked = units.find((u) => u.code === unit);
  const href = chosen && picked ? `${chosen.path}?unit=${picked.code}` : null;
  const about = TOOLS.find((t) => t.id === info);
  // Saved on every choice, as the page promises, not only when Open is clicked.
  // Same key and shape as before ({ tool, unit }); `grade` is added so a grade picked
  // before a unit is remembered too. Older saves without it still load.
  const remember = (next: { tool?: Tool | null; grade?: string; unit?: string | null }) => {
    const v = { tool, grade, unit, ...next };
    try {
      localStorage.setItem(KEY, JSON.stringify({ tool: v.tool, unit: v.unit, grade: v.grade }));
    } catch {
      /* private browsing: the choice just isn't remembered */
    }
  };
  const chooseTool = (t: Tool) => {
    setTool(t);
    remember({ tool: t });
  };
  const chooseGrade = (g: string) => {
    const keepUnit = unit && unit.startsWith(g + '.') ? unit : null;
    setGrade(g);
    setUnit(keepUnit);
    remember({ grade: g, unit: keepUnit });
  };
  const chooseUnit = (code: string) => {
    setUnit(code);
    remember({ unit: code, grade: code.split('.')[0] });
  };

  return (
    <div className={s.page}>
      <header className={s.bar}>
        <div className={s.barIn}>
          <span className={s.brand}>
            <span className={s.mark} aria-hidden="true">P</span>
            Premo
          </span>
          <span className={s.version}>{VERSION_FULL}</span>
        </div>
      </header>

      <main className={s.main}>
        <div className={s.hello}>
          <h1>Welcome to Premo</h1>
          <p>Get ready for your next math lesson.</p>
        </div>

        <section className={s.section}>
          <h2 className={s.label}>Choose how to start</h2>
          <div className={s.tools}>
            {TOOLS.map((t) => (
              <div key={t.id} className={s.toolWrap}>
                <button type="button" className={s.tool} aria-pressed={tool === t.id} onClick={() => chooseTool(t.id)}>
                  <span className={s.icon}>{t.id === 'prep' ? <PrepIcon /> : <CollabIcon />}</span>
                  <span className={s.toolName}>{t.label}</span>
                  <span className={s.toolWho}>{t.who}</span>
                </button>
                <button
                  type="button"
                  className={s.info}
                  aria-label={`About ${t.label}`}
                  aria-expanded={info === t.id}
                  aria-controls="tool-about"
                  onClick={() => setInfo(info === t.id ? null : t.id)}
                >
                  <InfoIcon />
                </button>
              </div>
            ))}
          </div>
          {about && (
            <div className={s.about} id="tool-about">
              <span className={s.aboutTitle}>{about.label}</span>
              <span className={s.aboutText}>{about.about}</span>
            </div>
          )}
        </section>

        {tool && (
          <>
            {grades.length > 1 && (
              <section className={s.section}>
                <h2 className={s.label}>Grade</h2>
                <div className={s.grades} role="group" aria-label="Grade">
                  {grades.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={s.grade}
                      aria-pressed={grade === g}
                      onClick={() => chooseGrade(g)}
                    >
                      Grade {g}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <section className={s.section}>
              <h2 className={s.label}>Unit</h2>
              <div className={s.units}>
                {units
                  .filter((u) => u.code.startsWith(grade + '.'))
                  .map((u) => (
                    <button key={u.code} type="button" className={s.unitBtn} aria-pressed={unit === u.code} onClick={() => chooseUnit(u.code)}>
                      <span className={s.unitNo}>Unit {u.code.split('.')[1]}</span>
                      <span className={s.unitText}>
                        <span className={s.unitTitle}>{u.title}</span>
                        <span className={s.unitMeta}>{u.lessons} lessons</span>
                      </span>
                    </button>
                  ))}
              </div>
              <span className={s.note}>Premo remembers your choice on this device.</span>
            </section>
          </>
        )}
      </main>

      <div className={s.foot}>
        <div className={s.footIn}>
          {href && chosen && picked ? (
            <Link className={s.go} href={href} onClick={() => remember({})}>
              Open {chosen.label} · Grade {picked.code.split('.')[0]}, Unit {picked.code.split('.')[1]} →
            </Link>
          ) : (
            <span className={`${s.go} ${s.goOff}`} aria-disabled="true">
              {tool ? 'Choose a unit' : 'Choose Prep or Collab'}
            </span>
          )}
        </div>
      </div>
      <p className={s.credit}>
        Lessons: <a href="https://im.kendallhunt.com/MS/teachers/1/index.html">IM 6–8 Math</a>, ©{' '}
        Illustrative Mathematics, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>.
      </p>
    </div>
  );
}
