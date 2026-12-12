// What Collab shows of IM's math and text: plainMath, proseLines, supportBody, groupingShort.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupingShort, plainMath, proseLines, supportBody } from './toCollab.ts';

test('plainMath: mixed numbers, inside or just outside the math', () => {
  assert.equal(plainMath('for \\(\\frac12\\), 1, and 1\\(\\frac12\\).'), 'for 1/2, 1, and 1 1/2.');
  assert.equal(plainMath('\\(1\\frac{1}{2}\\)'), '1 1/2');
  assert.equal(plainMath('\\(7 \\div 5 = 1\\frac{2}{5}\\)'), '7 ÷ 5 = 1 2/5');
  assert.equal(plainMath('\\(12\\frac34\\) and \\(\\frac34\\)'), '12 3/4 and 3/4');
});

test('plainMath: dollars, percent, operators, display style', () => {
  assert.equal(plainMath('8 cans for \\$6'), '8 cans for $6');
  assert.equal(plainMath('\\(\\$0.75\\)'), '$0.75');
  assert.equal(plainMath('\\(40\\%\\)'), '40%');
  assert.equal(plainMath('multiply: \\(\\displaystyle \\frac{P}{100} \\boldcdot x\\)'), 'multiply: P/100 · x');
  assert.equal(plainMath('\\(\\text{cost} \\times 2\\)'), 'cost × 2');
});

test('plainMath: a compound part of a fraction keeps its grouping', () => {
  assert.equal(plainMath('\\(\\frac{s \\boldcdot a}{s \\boldcdot b}\\)'), '(s · a)/(s · b)');
  assert.equal(plainMath('\\((0.3) \\boldsymbol \\boldcdot (0.0001)\\)'), '(0.3) · (0.0001)');
  assert.equal(plainMath('\\(\\frac{2c}{2b}\\)'), '2c/2b');
});

test('plainMath leaves no backslash or brace', () => {
  for (const x of ['\\(\\frac{1}{4} \\cdot 8\\)', 'costs \\$3', '\\(3 \\left( x \\right)\\)', '\\(\\frac{a+b}{2}\\)'])
    assert.doesNotMatch(plainMath(x), /[\\{}]/, x);
});

test('proseLines drops IM image placeholders, captions and table rows, and says so', () => {
  const r = proseLines(['Look at the line.', '[image: A double number line] [image: Expand image]', '| rate | per 1 |', '|---|---|', 'Then ask.']);
  assert.deepEqual(r.lines, ['Look at the line.', 'Then ask.']);
  assert.equal(r.dropped, true);
  assert.equal(proseLines(['Ask students.']).dropped, false);
});

test('supportBody drops the "Domains: MLRn Name." opening only', () => {
  assert.equal(
    supportBody('Speaking, Reading Representing: MLR8 Discussion Supports. Display sentence frames.'),
    'Display sentence frames.',
  );
  assert.equal(supportBody('Display sentence frames.'), 'Display sentence frames.');
});

test('groupingShort names each grouping in order', () => {
  assert.equal(groupingShort('Alone: 5–10 minutes of quiet think time on a first draft. Pairs: two partner rounds on the draft, then a short whole-class share.'), 'Alone, then pairs, then whole class');
  assert.equal(groupingShort('Think Pair Share: quiet think time, then explain to a partner, then whole class.'), 'Pairs, then whole class');
  assert.equal(groupingShort('Groups of 3–4: 1 minute of quiet think time'), 'Groups');
  assert.equal(groupingShort('Not set: IM’s launch names no grouping'), '');
});
