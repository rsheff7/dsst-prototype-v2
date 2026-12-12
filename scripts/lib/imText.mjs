/**
 * IM teacher page → text, shared by the pilot-unit scripts (unit-sources.mjs, unit-images.mjs).
 * A copy of the converter in u3-sources.mjs, kept identical so every unit's source text is
 * made the same way. u3-sources.mjs is left as it is: it runs its fetch on import.
 */
export const decode = (s) =>
  s
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&rsquo;|&#8217;/g, '’')
    .replace(/&lsquo;|&#8216;/g, '‘')
    .replace(/&ldquo;|&#8220;/g, '“')
    .replace(/&rdquo;|&#8221;/g, '”')
    .replace(/&mdash;|&#8212;/g, '—')
    .replace(/&ndash;|&#8211;/g, '–')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));

export function htmlToText(html) {
  let s = (/<main[\s\S]*?<\/main>/.exec(html) ?? /<body[\s\S]*?<\/body>/.exec(html) ?? [html])[0];
  s = s.replace(/<(script|style|nav|svg|footer|header)\b[\s\S]*?<\/\1>/g, '');
  // Whitespace in HTML source is not layout; only tags make lines.
  s = s.replace(/\s+/g, ' ');
  s = s.replace(/<math[\s\S]*?<annotation[^>]*>([\s\S]*?)<\/annotation>[\s\S]*?<\/math>/g, ' \\($1\\) ');
  s = s.replace(/<img[^>]*alt="([^"]*)"[^>]*>/g, ' [image: $1] ');
  s = s.replace(/<\/?h[1-6][^>]*>/g, '\n## ');
  // Tables: one row per line, cells joined by " | ". Line breaks inside a cell become spaces.
  s = s.replace(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g, (_, cell) => ' | ' + cell.replace(/<(br|\/p|\/div)[^>]*>/g, ' ') + ' ');
  s = s.replace(/<(br|\/p|\/li|\/div|\/tr|table|tr)\b[^>]*>/g, '\n');
  s = s.replace(/<[^>]+>/g, '');
  s = decode(s);
  s = s.replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').replace(/\n## \n/g, '\n');
  s = s.replace(/\n \[image: Expand image\] /g, '');
  // A header cell that opens with a <p>, or an empty top-left header cell, leaves "|" alone
  // on its line; join it to the row (an empty cell stays a cell: " | | header …").
  s = s.replace(/^[ \t]*\|[ \t]*\n(?![ \t]*\|)/gm, ' |');
  s = s.replace(/^[ \t]*\|[ \t]*\n(?=[ \t]*\|)/gm, ' |');
  return s.trim() + '\n';
}

export async function get(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}
