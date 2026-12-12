/**
 * Build label shown in the app's top bar and footer, so teacher feedback ties
 * to a specific build (weekly release protocol, 2026-11-15).
 *
 * Named in Tesla firmware style: year.week.build — calendar year, ISO week, and
 * the build number within that week. Bump the week each time you ship
 * (e.g. 2026.49 -> 2026.50); the trailing build increments within a week.
 */
export const BUILD = '2026.50.5';

/** Human date for the CC BY credit line: "Version: Dec 9, 2026". */
export const RELEASE_LABEL = 'Dec 11, 2026';

/** Top bar and printed record: "Version 2026.49.1". */
export const VERSION_FULL = `Version ${BUILD}`;
