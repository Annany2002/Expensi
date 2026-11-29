import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nameKey, planMerge, visibleIn } from './categories.ts';

test('names compare without case or spaces', () => {
  assert.equal(nameKey('  Food '), nameKey('food'));
});

test('a category shows from its first month, or when it has entries', () => {
  assert.equal(visibleIn('2026-11', '2026-10', 0), true);
  assert.equal(visibleIn('2026-10', '2026-10', 0), true);
  assert.equal(visibleIn('2026-09', '2026-10', 0), false);
  assert.equal(visibleIn('2026-09', '2026-10', 500), true);
});

test('a category deleted from a month stops showing from that month, unless it has entries', () => {
  assert.equal(visibleIn('2026-10', '2026-04', 0, '2026-10'), true);
  assert.equal(visibleIn('2026-11', '2026-04', 0, '2026-10'), false);
  assert.equal(visibleIn('2026-12', '2026-04', 900, '2026-10'), true);
});

const at = (s: string) => new Date(s);
test('per-month copies merge into the oldest, with the newest settings', () => {
  const plan = planMerge([
    {
      id: 'nov',
      name: 'Food',
      month: '2026-11',
      limit: 9000,
      color: '#f00',
      createdAt: at('2026-11-01'),
    },
    {
      id: 'sep',
      name: 'food ',
      month: '2026-09',
      limit: 7000,
      color: '#0f0',
      createdAt: at('2026-09-01'),
    },
    {
      id: 'oct',
      name: 'Food',
      month: '2026-10',
      limit: 8000,
      color: '#00f',
      createdAt: at('2026-10-01'),
    },
    {
      id: 'rent',
      name: 'Rent',
      month: '2026-10',
      limit: 0,
      color: '#999',
      createdAt: at('2026-10-02'),
    },
  ]);
  const food = plan.find((p) => p.keep === 'sep');
  assert.deepEqual(food, {
    keep: 'sep',
    drop: ['oct', 'nov'],
    set: { name: 'Food', limit: 9000, color: '#f00', startMonth: '2026-09' },
  });
  assert.deepEqual(plan.find((p) => p.keep === 'rent')?.drop, []);
});

test('running the plan again on merged data changes nothing', () => {
  const plan = planMerge([
    {
      id: 'sep',
      name: 'Food',
      month: '2026-09',
      limit: 9000,
      color: '#f00',
      createdAt: at('2026-09-01'),
    },
  ]);
  assert.deepEqual(plan[0].drop, []);
});
