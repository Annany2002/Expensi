import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeRunway } from './budget.ts';

const nov28 = new Date(2026, 10, 28, 12);

test('no budget means no runway', () => {
  assert.equal(computeRunway(null, 500, '2026-11', nov28), null);
  assert.equal(computeRunway(0, 500, '2026-11', nov28), null);
});

test('current month pace', () => {
  const r = computeRunway(60000, 42380, '2026-11', nov28)!;
  assert.equal(r.daysInMonth, 30);
  assert.equal(r.dayOfCalc, 28);
  assert.equal(r.daysRemaining, 2);
  assert.equal(r.remainingBudget, 17620);
  assert.equal(r.safeDailyAllowance, 8810);
  assert.equal(r.isPaceOver, false);
  assert.equal(r.exhaustionDays, 11);
  assert.equal(r.isCurrentMonth, true);
});

test('over budget', () => {
  const r = computeRunway(60000, 70000, '2026-11', nov28)!;
  assert.equal(r.safeDailyAllowance, 0);
  assert.equal(r.exhaustionDays, 0);
  assert.equal(r.isPaceOver, true);
});

test('past month uses the whole month', () => {
  const r = computeRunway(60000, 31000, '2026-10', nov28)!;
  assert.equal(r.dayOfCalc, 31);
  assert.equal(r.daysRemaining, 0);
  assert.equal(r.safeDailyAllowance, 29000);
  assert.equal(r.exhaustionDayFormatted, null);
});
