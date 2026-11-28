import { test } from 'node:test';
import assert from 'node:assert/strict';
import { planRecurringCopies, sameDayIn } from './recurring.ts';

test('same day next month, or the last day when the month is shorter', () => {
  assert.equal(sameDayIn('2026-12', '2026-11-05'), '2026-12-05');
  assert.equal(sameDayIn('2027-02', '2027-01-31'), '2027-02-28');
  assert.equal(sameDayIn('2028-02', '2028-01-31'), '2028-02-29');
});

const rent = {
  categoryId: 'c1',
  categoryName: 'Rent',
  amount: 22000,
  date: '2026-11-01',
  description: 'Flat rent',
  paymentMethod: 'NetBanking',
  isRecurring: true,
};
const food = {
  categoryId: 'c2',
  categoryName: 'Food',
  amount: 300,
  date: '2026-11-03',
  description: 'Lunch',
};

test('copies only last month’s recurring bills', () => {
  assert.deepEqual(planRecurringCopies([rent, food], [], '2026-12'), [
    {
      categoryId: 'c1',
      amount: 22000,
      date: '2026-12-01',
      description: 'Flat rent',
      paymentMethod: 'NetBanking',
    },
  ]);
});

test('skips a bill this month already has, ignoring case and spaces', () => {
  const typed = {
    ...rent,
    date: '2026-12-02',
    description: ' flat RENT',
    isRecurring: false,
    categoryName: 'rent',
  };
  assert.deepEqual(planRecurringCopies([rent], [typed], '2026-12'), []);
});

test('copies a bill once even if last month had it twice', () => {
  assert.equal(
    planRecurringCopies([rent, { ...rent, date: '2026-11-15' }], [], '2026-12').length,
    1,
  );
});

test('never copies EMI instalments', () => {
  assert.deepEqual(planRecurringCopies([{ ...rent, isEmi: true }], [], '2026-12'), []);
});
