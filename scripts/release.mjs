#!/usr/bin/env node
/**
 * Release script: bumps the Tesla-style build version, builds, tags, pushes.
 *
 * Usage: npm run release
 *
 * Order of operations:
 *   1. Require a clean working tree (refuse to run otherwise)
 *   2. Compute the next version (year.week.build)
 *   3. Write src/lib/version.ts
 *   4. Run `next build`
 *   5. If build fails → revert version.ts, exit 1
 *   6. git add + commit
 *   7. git tag v{version}
 *   8. git push origin HEAD && git push origin --tags
 */

import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const VERSION_FILE = resolve(ROOT, 'src/lib/version.ts');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function sh(cmd, { quiet } = {}) {
  const out = execSync(cmd, { cwd: ROOT, stdio: quiet ? 'pipe' : 'inherit', encoding: 'utf8' });
  return (out ?? '').trim();
}

function fail(msg) {
  console.error(`\n✗ ${msg}\n`);
  process.exit(1);
}

/** Current ISO-8601 week number. */
function isoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7; // Sun=7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
}

/** Human-readable date: "Dec 9, 2026" */
function releaseLabel(date = new Date()) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ---------------------------------------------------------------------------
// Step 1: Clean tree gate
// ---------------------------------------------------------------------------

// Use pipe so the output is actually captured (inherit returns null in Node).
const status = sh('git status --porcelain', { quiet: true });
if (status) {
  console.error(status);
  fail(
    '\nWorking tree has uncommitted changes.\n' +
    '  Commit or stash them before running release.'
  );
}

// ---------------------------------------------------------------------------
// Step 2: Compute next version
// ---------------------------------------------------------------------------

const src = readFileSync(VERSION_FILE, 'utf8');
const match = src.match(/BUILD\s*=\s*'(\d{4})\.(\d+)\.(\d+)'/);
if (!match) fail(`Cannot parse BUILD from ${VERSION_FILE}`);

const [, curYear, curWeek, curBuild] = match;
const now = new Date();
const year = now.getFullYear();
const week = isoWeek(now);

let newYear, newWeek, newBuild;

if (Number(curYear) !== year || Number(curWeek) !== week) {
  // New ISO week (or new year): increment week, reset build
  newYear = year;
  newWeek = week;
  newBuild = 1;
} else {
  // Same week: increment trailing build
  newYear = Number(curYear);
  newWeek = Number(curWeek);
  newBuild = Number(curBuild) + 1;
}

const newVersion = `${newYear}.${newWeek}.${newBuild}`;
const newLabel = releaseLabel(now);

console.log(`\n  Bumping: ${curYear}.${curWeek}.${curBuild} → ${newVersion}`);
console.log(`  Release label: ${newLabel}\n`);

// ---------------------------------------------------------------------------
// Step 3: Write version.ts
// ---------------------------------------------------------------------------

const updated = src
  .replace(/BUILD\s*=\s*'[^']*'/, `BUILD = '${newVersion}'`)
  .replace(/RELEASE_LABEL\s*=\s*'[^']*'/, `RELEASE_LABEL = '${newLabel}'`);

writeFileSync(VERSION_FILE, updated);

// ---------------------------------------------------------------------------
// Step 4: Build
// ---------------------------------------------------------------------------

console.log('Building…\n');
let buildOk = true;
try {
  execSync('npm run build', { cwd: ROOT, stdio: 'inherit' });
} catch {
  buildOk = false;
}

// ---------------------------------------------------------------------------
// Step 5: Revert on failure
// ---------------------------------------------------------------------------

if (!buildOk) {
  console.error('\n✗ Build failed. Reverting version bump.\n');
  sh('git checkout -- src/lib/version.ts');
  fail('Build failed — no changes were committed.');
}

// ---------------------------------------------------------------------------
// Step 6: Commit
// ---------------------------------------------------------------------------

sh('git add src/lib/version.ts');
sh(`git commit -m "release: ${newVersion}"`);
console.log(`  Committed.`);

// ---------------------------------------------------------------------------
// Step 7: Tag
// ---------------------------------------------------------------------------

sh(`git tag v${newVersion}`);
console.log(`  Tagged v${newVersion}.`);

// ---------------------------------------------------------------------------
// Step 8: Push
// ---------------------------------------------------------------------------

sh('git push origin HEAD');
sh('git push origin --tags');
console.log(`  Pushed to origin.\n`);

console.log(`✓ Released ${newVersion} (${newLabel})\n`);