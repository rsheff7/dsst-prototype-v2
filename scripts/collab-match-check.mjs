#!/usr/bin/env node
/**
 * Checks each Collab match file (content/u3/collab/<code>.json) against the lesson's content:
 * every index and id exists, each Prep misconception and strategy is listed at most once, and
 * every Premo moment and pattern is either matched or listed under `more`, so none is dropped
 * without a decision (docs/TOOLS-PLAN-ALIGNMENT.md, R5).
 *
 * Links are by index and id, so each one also stores the start of the text it linked (`text`).
 * If Prep's list is regenerated or a pattern is inserted, the indexes still exist but point at
 * other lines: the stored text no longer matches and the check fails, so someone looks again.
 *
 *   node scripts/collab-match-check.mjs           check
 *   node scripts/collab-match-check.mjs --stamp   write `text` for every link (after a person has
 *                                                 checked the links, never to silence a failure)
 *   node scripts/collab-match-check.mjs --release also fail any file not `reviewed` (before main)
 *   node scripts/collab-match-check.mjs --release-warn  list files not `reviewed` as warnings
 *                                                 (units not yet signed off; scripts/release-check.mjs)
 */
import fs from 'node:fs';
import path from 'node:path';
import { UNIT, unitFolder, UNIT_DIR } from './lib/unit.mjs';

// UNIT=<g.u> picks the unit (default 6.3; scripts/lib/unit.mjs).
const ROOT = UNIT_DIR;
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const STAMP = process.argv.includes('--stamp');
const RELEASE = process.argv.includes('--release');
const RELEASE_WARN = process.argv.includes('--release-warn');
let warnings = 0;
const FP = (x) => String(x ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
// Which kinds of Premo pattern can sit beside which of Prep's lists (R5 rules, Dec 11).
const PAIR_TYPES = ['error', 'almost', 'language', 'build'];
const STRATEGY_TYPES = ['build', 'stretch', 'almost'];
let errors = 0;
let pairsTotal = 0;
let pairsBare = 0;
const fail = (code, msg) => {
  errors++;
  console.log(`error ${code}: ${msg}`);
};

// The app reads match files through static imports: one left out of collabMatch.ts would pass here
// and never reach the screen.
const LOADER = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'lib', 'u3', 'collabMatch.ts'), 'utf8');

for (const f of fs.readdirSync(path.join(ROOT, 'collab')).filter((x) => x.endsWith('.json'))) {
  const code = f.replace(/\.json$/, '');
  if (!LOADER.includes(`content/${unitFolder(UNIT)}/collab/${f}`)) fail(code, `collab/${f} is not imported in src/lib/u3/collabMatch.ts, so the app never shows it`);
  const m = read(`collab/${f}`);
  const premo = read(`premo/${code}.json`);
  const v13 = read(`v13/${code}.json`);
  const seenMoments = new Set();
  const momentAct = new Map();
  const seenPatterns = new Set();
  // A pattern belongs to one activity: filed under another, it would show beside the wrong task.
  const patternIn = (n, aid) => premo.patterns[n] && premo.patterns[n].activityId !== aid && fail(code, `pattern ${n} is listed under ${aid}, not its activity ${premo.patterns[n].activityId}`);
  const take = (set, key, what) => (set.has(key) ? fail(code, `${what} ${key} listed twice`) : set.add(key));
  for (const [aid, a] of Object.entries(m.activities)) {
    const va = v13.activities[aid];
    if (!va) {
      fail(code, `activity ${aid} not in the v1.3.0 file`);
      continue;
    }
    const pairsSeen = new Set();
    const isIndex = (n, what) => Number.isInteger(n) || (fail(code, `${aid}: ${what} ${JSON.stringify(n)} is not a whole number`), false);
    // The stored start of each linked text must still match what the index points at.
    const fp = (x, field, now, what) => {
      if (STAMP) return ((x.text ??= {})[field] = now);
      if (x.text?.[field] === undefined) return fail(code, `${aid}: ${what} has no stored text; run with --stamp once a person has checked it`);
      if (JSON.stringify(x.text[field]) !== JSON.stringify(now)) fail(code, `${aid}: ${what} now reads "${now}", but was linked as "${x.text[field]}". Check the link.`);
    };
    for (const x of a.matches) {
      if (!isIndex(x.pair, 'pair')) continue;
      if (!va.pairs[x.pair]) fail(code, `${aid}: no Prep misconception ${x.pair}`);
      if (pairsSeen.has(x.pair)) fail(code, `${aid}: Prep misconception ${x.pair} matched twice`);
      pairsSeen.add(x.pair);
      pairsTotal++;
      if (!x.moment && x.pattern === null) pairsBare++;
      fp(x, 'pair', FP(va.pairs[x.pair]?.error), `pair ${x.pair}`);
      if (x.moment) {
        take(seenMoments, x.moment, 'moment'), momentAct.set(x.moment, aid);
        fp(x, 'moment', FP(premo.moments.find((mo) => mo.id === x.moment)?.see), `moment ${x.moment}`);
      }
      for (const n of [x.pattern, ...(x.also ?? [])].filter((n) => n !== null)) {
        if (!isIndex(n, 'pattern')) continue;
        take(seenPatterns, n, 'pattern'), patternIn(n, aid);
        const pt = premo.patterns[n];
        if (pt && !PAIR_TYPES.includes(pt.type)) fail(code, `${aid}: pattern ${n} is "${pt.type}"; a Prep misconception takes ${PAIR_TYPES.join(', ')}`);
      }
      if (x.pattern !== null) fp(x, 'pattern', FP(premo.patterns[x.pattern]?.says), `pattern ${x.pattern}`);
      if (x.also?.length) fp(x, 'also', x.also.map((n) => FP(premo.patterns[n]?.says)), `also ${x.also}`);
    }
    if (pairsSeen.size !== va.pairs.length) fail(code, `${aid}: ${va.pairs.length - pairsSeen.size} of Prep's misconceptions not listed`);
    for (const x of a.strategies) {
      if (!isIndex(x.strategy, 'strategy') || !isIndex(x.pattern, 'pattern')) continue;
      if (!va.strategies[x.strategy]) fail(code, `${aid}: no Prep strategy ${x.strategy}`);
      take(seenPatterns, x.pattern, 'pattern');
      patternIn(x.pattern, aid);
      const pt = premo.patterns[x.pattern];
      if (pt && !STRATEGY_TYPES.includes(pt.type)) fail(code, `${aid}: pattern ${x.pattern} is "${pt.type}"; a Prep strategy takes ${STRATEGY_TYPES.join(', ')}`);
      fp(x, 'strategy', FP(va.strategies[x.strategy]), `strategy ${x.strategy}`);
      fp(x, 'pattern', FP(pt?.says), `pattern ${x.pattern}`);
    }
    a.more.moments.forEach((id) => (take(seenMoments, id, 'moment'), momentAct.set(id, aid)));
    a.more.patterns.forEach((n) => (take(seenPatterns, n, 'pattern'), patternIn(n, aid)));
  }
  premo.moments.forEach((mo) => {
    if (!seenMoments.has(mo.id)) fail(code, `moment ${mo.id} (${mo.activityId}) is neither matched nor under "more"`);
    else if (momentAct.get(mo.id) !== mo.activityId) fail(code, `moment ${mo.id} is listed under ${momentAct.get(mo.id)}, not its activity ${mo.activityId}`);
  });
  premo.patterns.forEach((_, i) => !seenPatterns.has(i) && fail(code, `pattern ${i} (${premo.patterns[i].activityId}) is neither matched nor under "more"`));
  for (const id of seenMoments) if (!premo.moments.some((mo) => mo.id === id)) fail(code, `no moment ${id}`);
  for (const i of seenPatterns) if (!premo.patterns[i]) fail(code, `no pattern ${i}`);
  // A person signs off a match file; the release refuses one that isn't signed off.
  if (m.status === 'reviewed' && !(m.reviewedBy && m.reviewedOn)) fail(code, 'status is "reviewed" but reviewedBy or reviewedOn is missing');
  if (RELEASE && m.status !== 'reviewed') fail(code, `status is "${m.status}": a person must review it (reviewedBy, reviewedOn) before it goes to main`);
  else if (RELEASE_WARN && m.status !== 'reviewed') (warnings++, console.log(`warning ${code}: status is "${m.status}": not yet reviewed by a person`));
  if (STAMP) fs.writeFileSync(path.join(ROOT, 'collab', f), JSON.stringify(m, null, 1) + '\n');
  console.log(`${code}: ${m.status}, ${premo.moments.length} moments and ${premo.patterns.length} patterns accounted for`);
}
console.log(`Prep misconceptions with no Premo moment or pattern: ${pairsBare} of ${pairsTotal}`);
console.log(`collab matches: ${errors} errors${RELEASE_WARN ? `, ${warnings} not reviewed` : ''}${STAMP ? ' (text stamped)' : ''}`);
process.exit(errors ? 1 : 0);
