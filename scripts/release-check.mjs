#!/usr/bin/env node
/**
 * The release check for Collab match files, across every unit (`npm run check:release`).
 *
 * A unit in SIGNED_OFF must have every match file reviewed by a person: a draft there fails the
 * release. Every other unit may go out with drafts (Robert's call, Dec 13: the pilot units were
 * released before review), but each draft is listed as a warning so the gap stays visible.
 * Broken links fail in every unit.
 *
 * When a person has reviewed every match file in a unit, add the unit to SIGNED_OFF so it can't
 * slip back to draft unnoticed. Only a person decides that a unit is signed off.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const UNITS = ['6.3', '6.5', '6.6', '6.7', '6.8', '7.6', '7.7', '7.8'];
const SIGNED_OFF = ['6.3'];

const script = path.join(import.meta.dirname, 'collab-match-check.mjs');
let failed = [];
const summary = [];
for (const unit of UNITS) {
  const strict = SIGNED_OFF.includes(unit);
  const r = spawnSync(process.execPath, [script, strict ? '--release' : '--release-warn'], {
    env: { ...process.env, UNIT: unit },
    encoding: 'utf8',
  });
  const out = r.stdout + r.stderr;
  const lessons = (out.match(/^\d\.\d\.\d+: /gm) ?? []).length;
  const drafts = (out.match(/^warning /gm) ?? []).length;
  for (const line of out.split('\n')) if (/^(error|warning) /.test(line)) console.log(line);
  if (r.status !== 0) failed.push(unit);
  summary.push(
    `${unit}: ${r.status !== 0 ? 'FAIL' : 'ok'}, ${strict ? 'signed off' : `${drafts} of ${lessons} not reviewed`}`,
  );
}
console.log('\nRelease check, Collab match files by unit:');
for (const line of summary) console.log('  ' + line);
if (failed.length) {
  console.log(`\nrelease check: failed in ${failed.join(', ')}`);
  process.exit(1);
}
console.log('\nrelease check: passed (drafts above are warnings, not failures)');
