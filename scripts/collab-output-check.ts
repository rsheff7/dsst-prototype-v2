/**
 * Checks what Collab actually shows, for every Unit 3 lesson: runs the adapter (src/lib/u3/toCollab.ts)
 * on each lesson's files and fails on what no reader should see, and on IM buttons that point at a
 * part of IM's notes the activity doesn't have. Also prints how much of the Premo layer each lesson's
 * Collab shows matched to Prep, and how much only under "More to watch for".
 *
 *   node --experimental-strip-types scripts/collab-output-check.ts
 */
import fs from 'node:fs';
import path from 'node:path';
import { UNIT_DIR } from './lib/unit.mjs';
import { u3ToCollab } from '../src/lib/u3/toCollab.ts';

// UNIT=<g.u> picks the unit (default 6.3; scripts/lib/unit.mjs).
const ROOT = UNIT_DIR;
const read = (p: string) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const exists = (p: string) => fs.existsSync(path.join(ROOT, p));

// What must never reach the screen: TeX, braces, IM's image and caption markup, HTML, broken values.
const BAD: [RegExp, string][] = [
  [/\\[a-zA-Z$]/, 'TeX or an escaped character'],
  [/[{}]/, 'a brace'],
  [/\[image/, 'an image placeholder'],
  [/<\/?[a-z][^>]*>/i, 'HTML'],
  [/\bDescription:/, 'an image caption'],
  [/\bundefined\b|\bNaN\b/, 'undefined or NaN'],
];

let errors = 0;
const fail = (code: string, msg: string) => {
  errors++;
  console.log(`error ${code}: ${msg}`);
};

const walk = (x: unknown, at: string, out: [string, string][]) => {
  if (typeof x === 'string') out.push([at, x]);
  else if (Array.isArray(x)) x.forEach((y, i) => walk(y, `${at}[${i}]`, out));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) walk(v, at ? `${at}.${k}` : k, out);
};

const codes = fs
  .readdirSync(path.join(ROOT, 'im'))
  .map((f) => f.replace(/\.json$/, ''))
  .sort((a, b) => Number(a.split('.')[2]) - Number(b.split('.')[2]))
  // A lesson still being built (extracted, no Premo layer or plan yet) is skipped, unless the unit lists it as built.
  .filter((code) => {
    if (exists(`premo/${code}.json`) && exists(`plan/${code}.json`)) return true;
    if (read('unit.json').built.includes(code)) {
      fail(code, 'listed as built in unit.json but premo/ or plan/ is missing');
      return false;
    }
    console.log(`${code}: not built yet, skipped`);
    return false;
  });

for (const code of codes) {
  const im = read(`im/${code}.json`);
  const lesson = { schemaVersion: 1, im, premo: read(`premo/${code}.json`), images: exists(`images/${code}.json`) ? read(`images/${code}.json`) : {} };
  const match = exists(`collab/${code}.json`) ? read(`collab/${code}.json`) : null;
  const d = u3ToCollab(lesson as never, read(`plan/${code}.json`), exists(`v13/${code}.json`) ? read(`v13/${code}.json`) : null, match);

  const strings: [string, string][] = [];
  walk(d, '', strings);
  for (const [at, s] of strings) for (const [re, what] of BAD) if (re.test(s)) fail(code, `${what} in ${at}: "${s.slice(0, 80)}"`);

  // Each IM button must open a section IM's activity has (the panel would otherwise fall back).
  for (const ga of d.decision_guide.activities) {
    const a = im.activities.find((x: { id: string }) => x.id === ga.activity_id);
    for (const sc of ga.scenarios) {
      const s = sc.im_section;
      if (!s) continue;
      const has =
        s === 'supports' ? a.ell.length > 0
        : s === 'purpose' ? a.narrative.length > 0
        : s === 'response' ? !!a.response?.length
        : (a[s] ?? []).length > 0;
      if (!has) fail(code, `${ga.activity_id} "${sc.label.slice(0, 50)}": IM button opens ${s}, which IM's activity doesn't have`);
    }
  }

  const all = d.decision_guide.activities.flatMap((a) => a.scenarios);
  const more = all.filter((s) => s.more).length;
  const pats = d.anticipated_thinking.activities.flatMap((a) => a.patterns);
  console.log(
    `${code}: ${match ? `match file (${match.status})` : 'no match file'}; Moves ${all.length} scenarios, ${more} under More; ` +
      `Thinking ${pats.length} patterns, ${pats.filter((p) => p.more).length} under More`,
  );
}
console.log(`collab output: ${codes.length} lessons, ${errors} errors`);
process.exit(errors ? 1 : 0);
