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
export function ImCredit() {
  return (
    <p className={s.credit}>
      Adapted from{' '}
      <a href="https://im.kendallhunt.com/MS/teachers/1/3/index.html">IM 6–8 Math</a>,{' '}
      <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      <br />
      Version: {RELEASE_LABEL}
    </p>
  );
}
