import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  currentMonth,
  defaultExpenseDate,
  localISODate,
  monthShort,
  monthTitle,
  shortDate,
} from './month.ts';

const nov28 = new Date(2026, 10, 28, 1, 30); // 1:30 am local — UTC would still be 27 Nov in IST

test('month strings', () => {
  assert.equal(currentMonth(nov28), '2026-11');
  assert.equal(monthTitle('2026-11'), 'November 2026');
  assert.equal(monthShort('2026-11'), 'Nov 2026');
  assert.equal(shortDate('2026-11-28'), '28 Nov');
});

test('local date never shifts to UTC', () => {
  assert.equal(localISODate(nov28), '2026-11-28');
});

test('default expense date', () => {
  assert.equal(defaultExpenseDate('2026-11', nov28), '2026-11-28');
  assert.equal(defaultExpenseDate('2026-10', nov28), '2026-10-01');
});
