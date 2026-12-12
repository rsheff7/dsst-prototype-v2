#!/usr/bin/env node
/**
 * Where each lesson sits in a unit's Teacher Guide PDF, so it can be transcribed page by page.
 *
 *   node scripts/tg-pages.mjs <grade.unit> <pdf> [<pdf part 2> ...]
 *
 * The guides are IM's CC BY Teacher Guide PDFs that DSST supplied (Drive: "Grade 6", "Grade 7").
 * They are too large for the repository, so they are not in it; this records, for each lesson,
 * which file and which PDF pages (1-based) hold it. A lesson starts on the page whose first lines
 * read "Lesson <n>: <title>" and runs to the page before the next lesson, or to the end of the
 * file. Needs pdftotext (poppler). Writes content/g<g>u<u>/tg-pages.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [unit, ...pdfs] = process.argv.slice(2);
if (!/^[67]\.\d$/.test(unit ?? '') || !pdfs.length) { console.error('usage: tg-pages.mjs <grade.unit> <pdf> [...]'); process.exit(1); }
const [g, u] = unit.split('.');
const DIR = path.resolve(`content/g${g}u${u}`);
const order = JSON.parse(fs.readFileSync(path.join(DIR, 'lessons.json'), 'utf8')).lessons.map((l) => l.code);
const known = new Set(order);

const pages = (pdf) => Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }))[1]);
const text = (pdf, p) => execFileSync('pdftotext', ['-f', String(p), '-l', String(p), '-layout', pdf, '-'], { encoding: 'utf8' });

const out = { unit, files: [], lessons: {} };
let open = null; // the lesson still running at the end of the last file
for (const pdf of pdfs) {
  const name = path.basename(pdf), n = pages(pdf);
  out.files.push({ file: name, pages: n });
  for (let p = 1; p <= n; p++) {
    const all = text(pdf, p);
    if (/\. \. \. \./.test(all)) continue; // a contents page lists every lesson with dot leaders
    const head = all.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 6);
    const m = head.map((l) => /^Lesson (\d+): \S/.exec(l)).find(Boolean);
    const code = m && `${unit}.${m[1]}`;
    // Lessons come in order, so only the next one can start here.
    if (code && code === order[Object.keys(out.lessons).length]) {
      if (open) open.at(-1).to = p - 1;
      out.lessons[code] = [{ file: name, from: p, to: n }];
      open = out.lessons[code];
    } else if (p === 1 && open) {
      open.push({ file: name, from: 1, to: n }); // a lesson that carries over into the next part
    }
  }
}
// The last lesson runs into the unit's end matter (assessments, glossary); trimmed by whoever transcribes.
fs.writeFileSync(path.join(DIR, 'tg-pages.json'), JSON.stringify(out, null, 1) + '\n');
const missing = [...known].filter((c) => !out.lessons[c]);
console.log(unit, Object.keys(out.lessons).length, 'of', known.size, 'lessons found', missing.length ? 'missing: ' + missing.join(' ') : '');
