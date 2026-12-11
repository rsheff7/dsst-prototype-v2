#!/usr/bin/env node
/**
 * Checks each Collab match file (content/u3/collab/<code>.json) against the lesson's content:
 * every index and id exists, each Prep misconception and strategy is listed at most once, and
 * every Premo moment and pattern is either matched or listed under `more`, so none is dropped
 * without a decision (docs/TOOLS-PLAN-ALIGNMENT.md, R5).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', 'content', 'u3');
const read = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
let errors = 0;
const fail = (code, msg) => {
  errors++;
  console.log(`error ${code}: ${msg}`);
};

// The app reads match files through static imports: one left out of collabMatch.ts would pass here
// and never reach the screen.
const LOADER = fs.readFileSync(path.resolve(import.meta.dirname, '..', 'src', 'lib', 'u3', 'collabMatch.ts'), 'utf8');

for (const f of fs.readdirSync(path.join(ROOT, 'collab')).filter((x) => x.endsWith('.json'))) {
  const code = f.replace(/\.json$/, '');
  if (!LOADER.includes(`content/u3/collab/${f}`)) fail(code, `collab/${f} is not imported in src/lib/u3/collabMatch.ts, so the app never shows it`);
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
    for (const x of a.matches) {
      if (!va.pairs[x.pair]) fail(code, `${aid}: no Prep misconception ${x.pair}`);
      if (pairsSeen.has(x.pair)) fail(code, `${aid}: Prep misconception ${x.pair} matched twice`);
      pairsSeen.add(x.pair);
      if (x.moment) take(seenMoments, x.moment, 'moment'), momentAct.set(x.moment, aid);
      if (x.pattern !== null) take(seenPatterns, x.pattern, 'pattern'), patternIn(x.pattern, aid);
      for (const n of x.also ?? []) take(seenPatterns, n, 'pattern'), patternIn(n, aid);
    }
    if (pairsSeen.size !== va.pairs.length) fail(code, `${aid}: ${va.pairs.length - pairsSeen.size} of Prep's misconceptions not listed`);
    for (const x of a.strategies) {
      if (!va.strategies[x.strategy]) fail(code, `${aid}: no Prep strategy ${x.strategy}`);
      take(seenPatterns, x.pattern, 'pattern');
      patternIn(x.pattern, aid);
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
  console.log(`${code}: ${m.status}, ${premo.moments.length} moments and ${premo.patterns.length} patterns accounted for`);
}
console.log(`collab matches: ${errors} errors`);
process.exit(errors ? 1 : 0);
