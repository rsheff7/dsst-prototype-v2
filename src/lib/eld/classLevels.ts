/**
 * The class's WIDA levels, remembered on this device and shared by Premo Prep and Premo Collab,
 * so a teacher picks them once (D-001: "WIDA is set once, full stop"). Prep keeps the levels each
 * saved plan was written for; this is the default a new plan starts from, and what Collab shows.
 */
import type { WidaLevel } from './types';

const KEY = 'premo.widaLevels.v1';
const EVENT = 'premo:wida-levels';

const clean = (x: unknown): WidaLevel[] =>
  Array.isArray(x)
    ? ([...new Set(x.filter((l) => Number.isInteger(l) && l >= 1 && l <= 6))].sort((a, b) => a - b) as WidaLevel[])
    : [];

export function loadClassLevels(): WidaLevel[] {
  try {
    return typeof window === 'undefined' ? [] : clean(JSON.parse(window.localStorage.getItem(KEY) ?? '[]'));
  } catch {
    return [];
  }
}

export function saveClassLevels(levels: readonly WidaLevel[]): void {
  const next = clean(levels);
  try {
    if (JSON.stringify(next) === JSON.stringify(loadClassLevels())) return;
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing or full storage: the levels still apply on this page, just not remembered.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: next }));
}

/** Calls back when the levels change in this tab (Prep or Collab) or in another tab. */
export function onClassLevels(cb: (levels: WidaLevel[]) => void): () => void {
  const mine = (e: Event) => cb(clean((e as CustomEvent).detail));
  const other = (e: StorageEvent) => e.key === KEY && cb(loadClassLevels());
  window.addEventListener(EVENT, mine);
  window.addEventListener('storage', other);
  return () => {
    window.removeEventListener(EVENT, mine);
    window.removeEventListener('storage', other);
  };
}
