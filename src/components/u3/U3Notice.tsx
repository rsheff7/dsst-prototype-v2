'use client';

import { usePathname } from 'next/navigation';
import s from './u3.module.css';

import { RELEASE_LABEL, VERSION_FULL } from '@/lib/version';

export function PilotBanner() {
  return (
    <div className={s.pilot}>
      {VERSION_FULL} · {RELEASE_LABEL}
    </div>
  );
}

/** CC BY credit: source, licence, and that it was changed. */
/** `unit` ("6.5") points the link at that unit's IM pages; without it, Unit 3's. */
export function ImCredit({ unit }: { unit?: string }) {
  // Inside a lesson the unit is in the address (/plan/6.5.3); Unit 3 otherwise.
  const path = usePathname() ?? '';
  const [g, u] = (unit ?? /\/(\d\.\d)\.\d+/.exec(path)?.[1] ?? '6.3').split('.');
  return (
    <p className={s.credit}>
      Adapted from{' '}
      <a href={`https://im.kendallhunt.com/MS/teachers/${Number(g) - 5}/${u}/index.html`}>IM 6–8 Math</a>,{' '}
      <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      <br />
      Version: {RELEASE_LABEL}
    </p>
  );
}
