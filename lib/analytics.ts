import { monthShort, monthTitle, shiftMonth } from './month.ts';

interface Entry {
  amount: number;
  description: string;
  month: string;
  categoryId: string;
  isEmi: boolean;
  paymentMethod?: string;
}

interface CategoryRef {
  id: string;
  name: string;
  color: string;
}

export interface Slice {
  name: string;
  value: number;
  color: string;
  count: number;
  percentage: string;
}

export interface MonthTotal {
  month: string;
  label: string;
  regular: number;
  emi: number;
  total: number;
  count: number;
}

export interface RolloverRow {
  month: string;
  label: string;
  baseBudget: number | null;
  rolloverIn: number;
  effectiveBudget: number | null;
  spent: number;
  surplus: number;
  salary: number | null;
  netSavings: number | null;
}

export const PAYMENT_MODES = ['UPI', 'Card', 'Cash', 'NetBanking'] as const;

/** EMI instalments are always paid by card, whatever method was stored. */
export function paidWith(e: { isEmi: boolean; paymentMethod?: string }): string {
  return e.isEmi ? 'Card' : e.paymentMethod || 'UPI';
}

const pct = (part: number, whole: number) => (whole > 0 ? ((part / whole) * 100).toFixed(1) : '0');

export function buildRolloverTimeline({
  expenses,
  budgets,
  salaries,
  defaultSalary,
  rollover,
}: {
  expenses: Entry[];
  budgets: Record<string, number | null>;
  salaries: Record<string, number | null>;
  defaultSalary: number | null;
  rollover: boolean;
}): RolloverRow[] {
  const spentByMonth: Record<string, number> = {};
  expenses.forEach((e) => {
    if (e.month) spentByMonth[e.month] = (spentByMonth[e.month] || 0) + e.amount;
  });

  const months = [...new Set([...Object.keys(budgets), ...Object.keys(spentByMonth)])]
    .filter((m) => /^\d{4}-\d{2}$/.test(m))
    .sort();
  if (months.length === 0) return [];

  const rows: RolloverRow[] = [];
  let previous: RolloverRow | undefined;
  for (let m = months[0]; m <= months[months.length - 1]; m = shiftMonth(m, 1)) {
    const rolloverIn = rollover && previous && previous.surplus > 0 ? previous.surplus : 0;
    const baseBudget = budgets[m] ?? null;
    const effectiveBudget =
      baseBudget !== null || rolloverIn > 0 ? (baseBudget ?? 0) + rolloverIn : null;
    const spent = spentByMonth[m] || 0;
    const surplus =
      effectiveBudget !== null && effectiveBudget > 0 ? Math.max(0, effectiveBudget - spent) : 0;
    const salary = salaries[m] ?? defaultSalary ?? null;
    previous = {
      month: m,
      label: monthShort(m),
      baseBudget,
      rolloverIn,
      effectiveBudget,
      spent,
      surplus,
      salary,
      netSavings: salary !== null ? salary - spent : null,
    };
    rows.push(previous);
  }
  return rows;
}

export function buildMetrics<E extends Entry>(expenses: E[], categories: CategoryRef[]) {
  if (expenses.length === 0) return null;

  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const totalSpent = expenses.reduce((sum, e) => sum + e.amount, 0);

  const byMonth: Record<string, Omit<MonthTotal, 'month' | 'label'>> = {};
  const byCategory: Record<string, { value: number; count: number; color: string }> = {};
  const byMode: Record<string, { value: number; count: number }> = {};
  let largestExpense = expenses[0];

  expenses.forEach((e) => {
    const month = (byMonth[e.month] ??= { regular: 0, emi: 0, total: 0, count: 0 });
    month.total += e.amount;
    month.count += 1;
    if (e.isEmi) month.emi += e.amount;
    else month.regular += e.amount;

    // Categories are stored per month, so the same name is merged across months.
    const cat = categoryById.get(e.categoryId);
    const name = cat?.name || 'Uncategorised';
    const slot = (byCategory[name] ??= { value: 0, count: 0, color: cat?.color || '#3b82f6' });
    slot.value += e.amount;
    slot.count += 1;

    const mode = (byMode[paidWith(e)] ??= { value: 0, count: 0 });
    mode.value += e.amount;
    mode.count += 1;

    if (e.amount > largestExpense.amount) largestExpense = e;
  });

  const monthsCount = Object.keys(byMonth).length;
  const months: MonthTotal[] = Object.entries(byMonth)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, d]) => ({ month, label: monthShort(month), ...d }));

  return {
    totalSpent,
    totalTransactions: expenses.length,
    monthsCount,
    avgMonthlySpend: totalSpent / monthsCount,
    avgPerTransaction: totalSpent / expenses.length,
    largestExpense,
    categoryBreakdown: Object.entries(byCategory)
      .map(([name, d]): Slice => ({ name, ...d, percentage: pct(d.value, totalSpent) }))
      .sort((a, b) => b.value - a.value),
    paymentModes: Object.entries(byMode)
      .map(([name, d]) => ({ name, ...d, percentage: pct(d.value, totalSpent) }))
      .sort((a, b) => b.value - a.value),
    monthlyChartData: months,
    monthlyLedger: [...months].reverse().map((m) => ({ ...m, title: monthTitle(m.month) })),
  };
}

export type Metrics = NonNullable<ReturnType<typeof buildMetrics>>;
