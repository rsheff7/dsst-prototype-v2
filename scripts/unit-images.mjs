#!/usr/bin/env node
/**
 * R10 for the pilot units: the image addresses on each lesson's IM teacher pages, as
 * u3-images.mjs does for 6.3.
 *
 *   node scripts/unit-images.mjs <grade.unit> [lesson ...]      default: every lesson in lessons.json
 *
 * u3-sources.mjs keeps only each image's alt text ("[image: …]"). This reads the same
 * IM pages (im.kendallhunt.com, CC BY edition) and writes content/g<g>u<u>/images/<g.u.n>.json,
 * a map from alt text to IM's image address. The app shows IM's images from IM's own
 * servers (cms-assets.illustrativemathematics.org) rather than copying them: some are
 * third-party (e.g. U.S. Mint coin photos) and keep the credit IM prints beside them.
 */
import fs from 'node:fs';
import path from 'node:path';

const [unit, ...only] = process.argv.slice(2);
if (!/^[67]\.\d$/.test(unit ?? '')) { console.error('usage: unit-images.mjs <grade.unit> [lesson ...]'); process.exit(1); }
const [g, u] = unit.split('.');
const DIR = path.resolve(`content/g${g}u${u}`);
const OUT = path.join(DIR, 'images');
const BASE = `https://im.kendallhunt.com/MS/teachers/${Number(g) - 5}/${u}`;
const lessons = only.length ? only : JSON.parse(fs.readFileSync(path.join(DIR, 'lessons.json'), 'utf8')).lessons.map((l) => l.code.split('.')[2]);
const decode = (s) => s.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;|&rsquo;|&#8217;/g, '’').replace(/&lsquo;|&#8216;/g, '‘').replace(/&ldquo;|&#8220;/g, '“').replace(/&rdquo;|&#8221;/g, '”').replace(/&mdash;|&#8212;/g, '—').replace(/&ndash;|&#8211;/g, '–').replace(/&nbsp;/g, ' ').replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

fs.mkdirSync(OUT, { recursive: true });
for (const n of lessons) {
  const map = {};
  for (const page of ['index', 'preparation', 'practice']) {
    const res = await fetch(`${BASE}/${n}/${page}.html`, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) continue;
    const html = await res.text();
    // Number figures as u3-extract.mjs does: a full-size copy after "Expand image" is the same
    // figure; the nth figure with the same alt text is keyed "alt#n" (n ≥ 2).
    const seen = {};
    let last = null;
    for (const m of html.matchAll(/<img\b[^>]*>/g)) {
      const rawAlt = /\balt="([^"]*)"/.exec(m[0])?.[1];
      const src = /\bsrc="([^"]*)"/.exec(m[0])?.[1];
      if (rawAlt == null) continue;
      const alt = decode(rawAlt);
      if (alt === 'Expand image') { if (last) last.expanded = true; continue; }
      if (last && last.expanded && last.alt === alt) { last = null; continue; }
      seen[alt] = (seen[alt] ?? 0) + 1;
      last = { alt, expanded: false };
      if (!src || !/^https:\/\/cms-assets\.illustrativemathematics\.org\//.test(src)) continue;
      const key = alt.replace(/\\\\/g, '\\').trim() + (seen[alt] > 1 ? `#${seen[alt]}` : '');
      if (!map[key]) map[key] = src;
    }
  }
  fs.writeFileSync(path.join(OUT, `${unit}.${n}.json`), JSON.stringify(map, null, 1) + '\n');
  console.log(`${unit}.${n}`.padEnd(8), Object.keys(map).length, 'images');
}
