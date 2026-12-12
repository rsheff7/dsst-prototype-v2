#!/usr/bin/env node
/**
 * Build the IM layer of each Unit 3 lesson from IM's teacher pages.
 *
 *   node scripts/u3-extract.mjs [lesson ...]      default: 5 6 7 8 9
 *
 * UNIT=<g.u> picks the unit (default 6.3; scripts/lib/unit.mjs).
 *
 * Reads content/u3/source/6.3.<n>-{index,preparation}.txt (written by
 * u3-sources.mjs) and writes content/u3/im/6.3.<n>.json. Every string it
 * writes is a line of the source, unchanged; this script copies and sorts,
 * it never words anything.
 *
 * Three things are not on the web pages and are merged in from
 * content/u3/tg/6.3.<n>.json when that file exists: student responses, the
 * cool-down task and response, and extension responses. They come from the
 * Teacher Guide PDF, transcribed from the page images because its text layer
 * drops the mathematics.
 *
 * Task purpose is Premo's reading, not IM's label, and lives in
 * content/u3/purposes.json; it is merged in with the sentence it rests on.
 */
import fs from 'node:fs';
import path from 'node:path';
import { UNIT, UNIT_DIR } from './lib/unit.mjs';

const SRC = path.join(UNIT_DIR, 'source');
const TG = path.join(UNIT_DIR, 'tg');
const OUT = path.join(UNIT_DIR, 'im');
const lessons = process.argv.slice(2).length ? process.argv.slice(2) : ['5', '6', '7', '8', '9'];

/**
 * R10: number IM's figures so two images with the same alt text stay apart. IM prints each
 * figure as "[image: X] [image: Expand image]" then a full-size copy "[image: X]"; the copy
 * gets the same name and is dropped below. The nth figure with alt X becomes "[image#n: X]"
 * (n ≥ 2), matching scripts/u3-images.mjs, which numbers the page's <img> tags the same way.
 */
const numberFigures = (text) => {
  const seen = {};
  let last = null; // { alt, name, expanded }
  return text.replace(/\[image: ([^\]]*)\]/g, (tok, alt) => {
    if (alt === 'Expand image') { if (last) last.expanded = true; return tok; }
    if (last && last.expanded && last.alt === alt) { const name = last.name; last = null; return name; }
    seen[alt] = (seen[alt] ?? 0) + 1;
    const name = seen[alt] > 1 ? `[image#${seen[alt]}: ${alt}]` : tok;
    last = { alt, name, expanded: false };
    return name;
  });
};
const read = (f) => numberFigures(fs.readFileSync(path.join(SRC, f), 'utf8')).split('\n').map((l) => l.trim());
const isHead = (l) => l.startsWith('## ');
const head = (l) => l.replace(/^##\s*/, '').trim();
const GATED = /Teachers with a valid work email address/;
const content = (lines) => {
  // Drop empty lines, the duplicated image alt text IM emits, and sign-in notices.
  const out = [];
  for (const l of lines) {
    if (!l || l === '|' || GATED.test(l)) continue;
    // The labels of IM's digital/print switch, printed above some launches.
    if (/^(Digital|Print)$/.test(l)) continue;
    // IM's full-size copy of a figure, right after it or after its description.
    if (/^\[image(#\d+)?:/.test(l) && out.slice(-2).some((o) => o.replace(/\s*\[image: Expand image\]$/, '') === l)) continue;
    out.push(l);
  }
  return out;
};
/** Lines under the first heading `name` that comes after the heading `anchor`. */
function sectionAfter(lines, anchor, name) {
  const i = lines.findIndex((l) => isHead(l) && head(l) === anchor);
  return i < 0 ? [] : section(lines.slice(i + 1), name);
}

/** Lines after the heading `name` up to the next heading, or up to `stop`. */
function section(lines, name, stop = isHead) {
  const i = lines.findIndex((l) => isHead(l) && head(l) === name);
  if (i < 0) return [];
  const rest = lines.slice(i + 1);
  const j = rest.findIndex((l) => stop(l));
  return j < 0 ? rest : rest.slice(0, j);
}

const ACCESS = /^(Representation|Engagement|Action and Expression): ([^.]+)\.\s*(.*)$/;
// IM also writes "Reading; Representing: MLR6 …" (7.6.17) and "Conversing: Use this modified version of MLR4 …" (7.7.4).
const ELL = /^([A-Z][A-Za-z,; ]*?): (?:This activity uses |Use this modified version of )?(MLR ?\d)\s*:?\s*([A-Z][^.]*?)\.\s*(.*)$/;
const DOMAINS = ['speaking', 'listening', 'writing', 'reading', 'conversing', 'representing'];
const PRINCIPLES = [
  ['support sense-making', 'support-sense-making'],
  ['supporting sense-making', 'support-sense-making'],
  ['optimize output', 'optimize-output'],
  ['cultivate conversation', 'cultivate-conversation'],
  ['maximize meta-awareness', 'maximize-meta-awareness'],
];

// IM's routine names. Where IM runs the name into its sentence ("MLR4 Information Gap to give
// students a purpose…", 6.7.7), the name is cut at the known name.
const MLR_NAMES = { 1: 'Stronger and Clearer Each Time', 2: 'Collect and Display', 3: 'Clarify, Critique, Correct', 4: 'Information Gap', 5: 'Co-Craft Questions', 6: 'Three Reads', 7: 'Compare and Connect', 8: 'Discussion Supports' };
const mlrName = (mlr, text) => {
  const known = MLR_NAMES[mlr.replace(/\D/g, '')];
  const t = text.trim();
  return known && t.startsWith(known) && t.length > known.length + 20 ? known : t;
};

/** Pull access and English-learner supports out of a run of lines, leaving the rest. */
function supports(lines, phase) {
  const access = [];
  const ell = [];
  const rest = [];
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    const a = ACCESS.exec(l);
    if (a && /^Supports accessibility for:/.test(lines[i + 1] ?? '')) {
      access.push({
        area: a[1],
        title: a[2].trim(),
        text: l,
        supports: lines[i + 1].replace(/^Supports accessibility for:\s*/, '').split(/;\s*/).map((x) => x.trim()).filter(Boolean),
      });
      i++;
      continue;
    }
    // An older form with no "Supports accessibility for" line (6.6.18's 18.4): the area names the support.
    const old = /^(Receptive\/Expressive Language): ([^.]+)\./.exec(l);
    if (old) {
      access.push({ area: old[1], title: old[2].trim(), text: l, supports: [old[1]] });
      continue;
    }
    // IM sometimes prints the design principle on the support's own line.
    const inl = /\s*Design Principles?\(s\):.*$/.exec(l);
    const lt = inl ? l.slice(0, inl.index).trim() : l;
    const e = ELL.exec(lt);
    // IM sometimes runs a support over two paragraphs before its principle line (7.7.14's 14.2).
    const isPrinciple = (x) => /^Design Principles?\(s\):/.test(x ?? '');
    const two = e && !inl && !isPrinciple(lines[i + 1]) && isPrinciple(lines[i + 2]) && !ELL.exec(lines[i + 1] ?? '') && !ACCESS.exec(lines[i + 1] ?? '');
    if (e && (inl || isPrinciple(lines[i + 1]) || two)) {
      const pLine = inl ? inl[0].trim() : two ? lines[i + 2] : lines[i + 1];
      const pl = pLine.toLowerCase();
      ell.push({
        routine: `${e[2].replace(' ', '')}: ${mlrName(e[2], e[3])}`,
        phase,
        domains: DOMAINS.filter((d) => e[1].toLowerCase().includes(d)),
        principles: PRINCIPLES.filter(([k]) => pl.includes(k)).map(([, v]) => v),
        text: two ? `${lt} ${lines[i + 1]}` : lt,
        principleLine: pLine,
      });
      if (!inl) i += two ? 2 : 1;
      continue;
    }
    rest.push(l);
  }
  return { access, ell, rest };
}

function alignment(header) {
  const al = { buildingOn: [], addressing: [], buildingTowards: [] };
  let cur = null;
  for (const l of header) {
    if (l === 'Building On') cur = 'buildingOn';
    else if (l === 'Addressing') cur = 'addressing';
    else if (l === 'Building Towards') cur = 'buildingTowards';
    else if (/^\d\.[A-Z]{1,3}\./.test(l) && cur) al[cur].push(l);
    else if (l === 'Routines and Materials') cur = null;
  }
  return al;
}

function routines(header) {
  const i = header.indexOf('Instructional Routines');
  if (i < 0) return [];
  const out = [];
  for (const l of header.slice(i + 1)) {
    if (/^Required (Materials|Preparation)$/.test(l) || isHead(l)) break;
    if (l) out.push(l);
  }
  return out;
}

const ACT_HEAD = /^## (\d+\.\d+): (.+?)(?: \((\d+) minutes\))?$/; // the project lesson (6.5.15) prints no minutes

function activity(block, purposes, tg) {
  const m = ACT_HEAD.exec(block[0]);
  const [, id, rawTitle, mins] = m;
  const coolDown = /^Cool-down - /.test(rawTitle);
  const title = rawTitle.replace(/^Cool-down - /, '');
  // IM marks the slot with a heading; everything above it is the activity's header.
  const SLOTS = ['Warm-up', 'Activity', 'Optional activity', 'Cool-Down'];
  const firstHead = block.findIndex((l, i) => i > 0 && isHead(l) && SLOTS.includes(head(l)));
  const header = block.slice(1, firstHead < 0 ? undefined : firstHead).map((l) => (isHead(l) ? head(l) : l));
  const slotHead = firstHead < 0 ? '' : head(block[firstHead]);
  const slot = coolDown ? 'cool-down' : slotHead === 'Warm-up' ? 'warm-up' : slotHead === 'Optional activity' ? 'optional' : 'activity';
  const whole = block.slice(firstHead < 0 ? block.length : firstHead);
  // IM sometimes prints a Digital version of the activity, then the Print version the Teacher
  // Guide uses (7.7.10's 10.3 has a launch, task and extension in each). Read only the print
  // version; keep the digital launch's supports, which IM sometimes prints only there (6.6.18).
  const dAt = whole.indexOf('Digital');
  const pAt = whole.indexOf('Print');
  const split = dAt >= 0 && pAt > dAt;
  const body = split ? [...whole.slice(0, dAt), ...whole.slice(pAt)] : whole;
  const digitalLaunch = split ? supports(content(section(whole.slice(dAt, pAt), 'Launch')), 'launch') : { ell: [], access: [] };

  const narrative = content(section(body, slotHead));
  // IM sometimes prints a digital version, then the print version the Teacher Guide uses (6.3.3's
  // stations): take the last "Student Facing" block before the extension or the activity synthesis.
  const endAt = body.findIndex((l) => isHead(l) && ['Are you ready for more?', 'Activity Synthesis'].includes(head(l)));
  const facing = body.map((l, i) => (isHead(l) && head(l) === 'Student Facing' && (endAt < 0 || i < endAt) && head(body[i + 1] ?? '') !== 'Are you ready for more?' ? i : -1)).filter((i) => i >= 0);
  // With a Digital and a Print launch (6.6.18, 7.8.2, 7.8.7), the launch lines are the print one's,
  // the last before that task. IM sometimes prints a support in only one of them (6.6.18's Peer
  // Tutors), so the supports are taken from every launch, once each.
  const taskAt = facing.length > 1 ? facing[facing.length - 1] : -1;
  const launchAt = body.map((l, i) => (isHead(l) && head(l) === 'Launch' && i < taskAt ? i : -1)).filter((i) => i >= 0);
  const launchPart = (() => {
    const once = (xs) => xs.filter((x, k) => xs.findIndex((y) => y.text === x.text) === k);
    if (launchAt.length < 2) {
      const p = supports(content(section(body, 'Launch')), 'launch');
      return { ...p, ell: once([...digitalLaunch.ell, ...p.ell]), access: once([...digitalLaunch.access, ...p.access]) };
    }
    const parts = launchAt.map((i) => supports(content(section(body.slice(i), 'Launch')), 'launch'));
    return { ...parts[parts.length - 1], ell: once(parts.flatMap((q) => q.ell)), access: once(parts.flatMap((q) => q.access)) };
  })();
  const task = content(section(body.slice(facing.length > 1 ? facing[facing.length - 1] : 0), 'Student Facing'));
  const synthPart = supports(content(section(body, 'Activity Synthesis')), 'synthesis');
  const misconceptions = content(section(body, 'Anticipated Misconceptions'));
  // The extension runs from its heading to its Student Response; IM sometimes
  // marks its first item up as a heading, so headings in between are content.
  const extAt = body.findIndex((l) => isHead(l) && head(l) === 'Are you ready for more?');
  // It ends at its Student Response, or, where IM prints none (6.6.3), at the next section.
  const EXT_END = ['Student Response', 'Activity Synthesis', 'Anticipated Misconceptions', 'Access for English Learners', 'Access for Students with Disabilities', 'Lesson Synthesis'];
  const extEnd = extAt < 0 ? -1 : body.findIndex((l, i) => i > extAt && isHead(l) && EXT_END.includes(head(l)));
  const extTask = extAt < 0 ? [] : content(body.slice(extAt + 1, extEnd < 0 ? undefined : extEnd).map((l) => (isHead(l) ? head(l) : l)));
  const t = tg?.activities?.[id] ?? {};
  const p = purposes[id];
  const rts = routines(header);
  return {
    id,
    slot,
    title,
    minutes: Number(mins),
    purpose: p?.purpose ?? null,
    purposeEvidence: p?.evidence ?? null,
    routines: rts,
    fivePractices: rts.some((r) => /^Anticipate, Monitor, Select, Sequence, Connect$/.test(r)),
    alignment: alignment(header),
    narrative,
    launch: launchPart.rest,
    // Premo lines the TG transcription adds to a task, after the IM line they follow (or at the end):
    // 7.8.19's info-gap card text, which IM's web page shows only as an image. Bracketed, never IM's words.
    task: (t.taskAdd ?? []).reduce((lines, add) => {
      const at = add.after ? lines.findIndex((l) => l.startsWith(add.after)) : -1;
      if (add.after && at < 0) throw new Error(`${id}: taskAdd.after "${add.after}" matches no task line`);
      return at < 0 ? [...lines, ...add.lines] : [...lines.slice(0, at + 1), ...add.lines, ...lines.slice(at + 1)];
    }, task),
    response: t.response ?? null,
    misconceptions,
    synthesis: synthPart.rest,
    extension: extTask.length ? { task: extTask, response: t.extensionResponse ?? null } : null,
    ell: [...launchPart.ell, ...synthPart.ell],
    access: [...launchPart.access, ...synthPart.access],
  };
}

const MODES = [
  [/orally/, 'orally'],
  [/in writing/, 'in writing'],
  [/other representations/, 'other representations'],
];

function lesson(n) {
  const idx = read(`${UNIT}.${n}-index.txt`);
  const prep = read(`${UNIT}.${n}-preparation.txt`);
  const purposes = JSON.parse(fs.readFileSync(path.join(UNIT_DIR, 'purposes.json'), 'utf8'));
  const tgFile = path.join(TG, `${UNIT}.${n}.json`);
  const tg = fs.existsSync(tgFile) ? JSON.parse(fs.readFileSync(tgFile, 'utf8')) : null;
  const unit = JSON.parse(fs.readFileSync(path.join(UNIT_DIR, 'unit.json'), 'utf8'));
  const code = `${UNIT}.${n}`;

  const lessonHead = prep.findIndex((l) => l === `## Lesson ${n}`);
  const title = head(prep.slice(lessonHead + 1).find((l) => l) ?? '');

  const goals = content(sectionAfter(prep, 'Learning Goals', 'Teacher Facing'));
  const targets = content(sectionAfter(prep, 'Learning Targets', 'Student Facing'));

  // Activities: split the index page at each activity heading.
  const starts = idx.map((l, i) => (ACT_HEAD.test(l) ? i : -1)).filter((i) => i >= 0);
  const synthAt = idx.findIndex((l) => l === '## Lesson Synthesis');
  const blocks = starts.map((s, k) => idx.slice(s, k + 1 < starts.length ? starts[k + 1] : idx.length));
  const all = blocks.map((b) => {
    // The last regular activity runs into the lesson synthesis; cut it there.
    const cut = b.findIndex((l, i) => i > 0 && l === '## Lesson Synthesis');
    return activity(cut < 0 ? b : b.slice(0, cut), purposes, tg);
  });
  const cool = all.find((a) => a.slot === 'cool-down');
  const activities = all.filter((a) => a.slot !== 'cool-down');

  // A project lesson (6.3.17) has no lesson synthesis or student summary.
  const lessonSynthesis = synthAt < 0 ? [] : content(idx.slice(synthAt + 1, starts.find((s) => s > synthAt))).filter((l) => !isHead(l));
  const sumAt = idx.findIndex((l) => head(l) === 'Student Lesson Summary');
  const summary = sumAt < 0 ? [] : content(section(idx.slice(sumAt + 1), 'Student Facing', (l) => isHead(l) || GATED.test(l)));

  return {
    code: `${UNIT}.${n}`,
    title,
    section: unit.sections.find((x) => x.lessons.includes(code))?.title ?? null,
    goals: goals.map((text) => ({ text, modes: MODES.filter(([re]) => re.test(text)).map(([, v]) => v) })),
    targets,
    narrative: content(section(prep, 'Lesson Narrative')),
    materials: content(section(prep, 'Required Materials')),
    preparation: content(section(prep, 'Required Preparation')),
    standards: alignment(content(section(prep, 'CCSS Standards'))),
    activities,
    lessonSynthesis,
    coolDown: {
      id: cool?.id ?? null,
      title: cool?.title ?? null,
      minutes: cool?.minutes ?? null,
      task: tg?.coolDown?.task ?? null,
      response: tg?.coolDown?.response ?? null,
    },
    summary,
    vocabulary: unit.terminology[code] ?? { receptive: [], productive: [] },
    languageUses: unit.languageProgression.filter((u) => u.items.some((i) => i.lessons.includes(code))).map((u) => u.use),
    sources: [
      `https://im.kendallhunt.com/MS/teachers/${UNIT[0] - 5}/${UNIT[2]}/${n}/index.html`,
      `https://im.kendallhunt.com/MS/teachers/${UNIT[0] - 5}/${UNIT[2]}/${n}/preparation.html`,
      ...(tg ? [`IM 6–8 Math Teacher Guide, Grade ${UNIT[0]} Unit ${UNIT[2]} (CC BY), transcribed from page images`] : []),
    ],
  };
}

fs.mkdirSync(OUT, { recursive: true });
for (const n of lessons) {
  const l = lesson(n);
  fs.writeFileSync(path.join(OUT, `${l.code}.json`), JSON.stringify(l, null, 1) + '\n');
  const ells = l.activities.reduce((k, a) => k + a.ell.length, 0);
  console.log(
    l.code,
    l.title,
    '|',
    l.activities.map((a) => `${a.id} ${a.slot} ${a.minutes}m${a.purpose ? '' : ' (no purpose)'}${a.response ? '' : ' (no response)'}`).join(', '),
    '| ELL',
    ells,
    '| cool-down',
    l.coolDown.title,
    l.coolDown.task ? '' : '(no task yet)',
  );
}
