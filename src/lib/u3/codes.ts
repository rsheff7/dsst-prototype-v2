/**
 * Lesson-code helpers with no content attached. Client components import these from here, not
 * from content.ts, which holds every lesson's files and would send them all to the browser.
 */
/** The unit a lesson code ("6.5.4") belongs to. */
export const unitCodeOf = (code: string) => code.split('.').slice(0, 2).join('.');
