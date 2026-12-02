#!/usr/bin/env node
// R11: every section's text color against its tint and against white meets WCAG AA (4.5:1).
import fs from 'node:fs';
const css = fs.readFileSync('src/app/globals.css', 'utf8');
const tok = Object.fromEntries([...css.matchAll(/--sec-(\w+)-(text|bg|border):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [`${m[1]}-${m[2]}`, m[3]]));
const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
let bad = 0;
for (const s of new Set(Object.keys(tok).map((k) => k.split('-')[0]))) {
  const r1 = ratio(tok[`${s}-text`], tok[`${s}-bg`]), r2 = ratio(tok[`${s}-text`], '#FFFFFF');
  const ok = r1 >= 4.5 && r2 >= 4.5; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${s.padEnd(18)} on tint ${r1.toFixed(2)}  on white ${r2.toFixed(2)}`);
}
process.exit(bad ? 1 : 0);
