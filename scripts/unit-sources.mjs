#!/usr/bin/env node
/**
 * Fetch IM's teacher pages for a pilot unit and keep them as text, as u3-sources.mjs does for 6.3.
 *
 *   node scripts/unit-sources.mjs <grade.unit> [lesson ...]     e.g. 6.5, or 7.8 3 4
 *
 * Source: IM 6–8 Math, CC BY edition, teacher view on im.kendallhunt.com (course 1 = grade 6,
 * course 2 = grade 7). Writes content/g<grade>u<unit>/source/<g.u>-unit.txt and
 * <g.u.n>-{index,preparation,practice}.txt, and lists the unit's lessons in
 * content/g<grade>u<unit>/lessons.json. Re-running overwrites them; never edit them by hand.
 */
import fs from 'node:fs';
import path from 'node:path';
import { htmlToText, get, decode } from './lib/imText.mjs';

const [unit, ...only] = process.argv.slice(2);
if (!/^[67]\.\d$/.test(unit ?? '')) { console.error('usage: unit-sources.mjs <grade.unit> [lesson ...]'); process.exit(1); }
const [g, u] = unit.split('.');
const DIR = path.resolve(`content/g${g}u${u}`);
const OUT = path.join(DIR, 'source');
const BASE = `https://im.kendallhunt.com/MS/teachers/${Number(g) - 5}/${u}`;

fs.mkdirSync(OUT, { recursive: true });
const unitHtml = await get(`${BASE}/index.html`);
const titles = {};
for (const m of unitHtml.matchAll(/href="\/MS\/teachers\/\d\/\d\/(\d+)\/preparation\.html"[^>]*>([\s\S]*?)<\/a>/g)) {
  const t = decode(m[2].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().replace(/^\d+\s+/, '');
  if (t && !titles[m[1]]) titles[m[1]] = t;
}
const lessons = Object.keys(titles).map(Number).sort((a, b) => a - b).map(String);
const unitText = htmlToText(unitHtml).split('\n');
const unitTitle = unitText[0].replace(/^##\s*/, '').replace(/^\d\.\d\s+/, '').trim();
// The unit page lists lessons under section headings ("## Rates", then " 5Comparing Speeds…").
const sections = [];
for (const line of unitText.slice(unitText.indexOf('## Lessons') + 1)) {
  if (line.startsWith('## ')) sections.push({ title: line.slice(3).trim(), lessons: [] });
  else if (/^\s*\d+\S/.test(line) && sections.length) sections.at(-1).lessons.push(`${unit}.${/\d+/.exec(line)[0]}`);
}
fs.writeFileSync(path.join(DIR, 'lessons.json'), JSON.stringify({
  code: unit, title: unitTitle, source: `${BASE}/index.html`,
  sections: sections.filter((x) => x.lessons.length),
  lessons: lessons.map((n) => ({ code: `${unit}.${n}`, title: titles[n] })),
}, null, 1) + '\n');
console.log(unit, unitTitle, lessons.length, 'lessons');

const jobs = [[`${unit}-unit`, `${BASE}/index.html`]];
for (const n of only.length ? only : lessons) for (const p of ['index', 'preparation', 'practice']) jobs.push([`${unit}.${n}-${p}`, `${BASE}/${n}/${p}.html`]);
for (const [name, url] of jobs) {
  try {
    const text = `Source: ${url}\n\n` + htmlToText(await get(url));
    fs.writeFileSync(path.join(OUT, `${name}.txt`), text);
  } catch (e) {
    // A project lesson has no practice page; anything else missing is worth seeing.
    console.log(name.padEnd(20), 'skipped:', e.message);
  }
}
