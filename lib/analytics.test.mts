import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMetrics, buildRolloverTimeline } from './analytics.ts';
import { shiftMonth } from './month.ts';

const e = (month: string, amount: number, extra: Record<string, unknown> = {}) => ({
  id: `${month}-${amount}`,
  categoryId: 'food-oct',
  amount,
  date: `${month}-05`,
  month,
  description: 'Item',
  isEmi: false,
  paymentMethod: 'UPI',
  ...extra,
});

test('shiftMonth steps across year ends', () => {
  assert.equal(shiftMonth('2026-11', 1), '2026-12');
  assert.equal(shiftMonth('2026-12', 1), '2027-01');
  assert.equal(shiftMonth('2026-01', -1), '2025-12');
});

test('rollover carries an unspent budget into the next month', () => {
  const rows = buildRolloverTimeline({
    expenses: [e('2026-10', 32000), e('2026-11', 43560)],
    budgets: { '2026-10': 50000, '2026-11': 60000 },
    salaries: {},
    defaultSalary: 120000,
    rollover: true,
  });
  assert.deepEqual(
    rows.map((r) => [r.month, r.rolloverIn, r.effectiveBudget, r.surplus, r.netSavings]),
    [
      ['2026-10', 0, 50000, 18000, 88000],
      ['2026-11', 18000, 78000, 34440, 76440],
    ],
  );
});

test('rollover off carries nothing, and gap months are filled in', () => {
  const rows = buildRolloverTimeline({
    expenses: [e('2026-11', 1000)],
    budgets: { '2026-09': 5000 },
    salaries: { '2026-10': 90000 },
    defaultSalary: null,
    rollover: false,
  });
  assert.deepEqual(
    rows.map((r) => [r.month, r.baseBudget, r.rolloverIn, r.effectiveBudget, r.salary]),
    [
      ['2026-09', 5000, 0, 5000, null],
      ['2026-10', null, 0, null, 90000],
      ['2026-11', null, 0, null, null],
    ],
  );
});

test('metrics: totals, EMI counted as card, categories merged by name', () => {
  const m = buildMetrics(
    [
      e('2026-10', 1000),
      e('2026-11', 3000, { categoryId: 'food-nov' }),
      e('2026-11', 6000, { categoryId: 'gadgets', isEmi: true, paymentMethod: undefined }),
    ],
    [
      { id: 'food-oct', name: 'Food', color: '#f59e0b' },
      { id: 'food-nov', name: 'Food', color: '#f59e0b' },
      { id: 'gadgets', name: 'Gadgets', color: '#8b5cf6' },
    ],
  );
  assert.ok(m);
  assert.equal(m.totalSpent, 10000);
  assert.equal(m.monthsCount, 2);
  assert.equal(m.avgMonthlySpend, 5000);
  assert.equal(m.largestExpense.amount, 6000);
  assert.deepEqual(
    m.categoryBreakdown.map((c) => [c.name, c.value, c.count, c.percentage]),
    [
      ['Gadgets', 6000, 1, '60.0'],
      ['Food', 4000, 2, '40.0'],
    ],
  );
  assert.deepEqual(
    m.paymentModes.map((p) => [p.name, p.value]),
    [
      ['Card', 6000],
      ['UPI', 4000],
    ],
  );
  assert.deepEqual(
    m.monthlyChartData.map((d) => [d.month, d.regular, d.emi]),
    [
      ['2026-10', 1000, 0],
      ['2026-11', 3000, 6000],
    ],
  );
  assert.deepEqual(
    m.monthlyLedger.map((d) => d.month),
    ['2026-11', '2026-10'],
  );
  assert.equal(buildMetrics([], []), null);
});
