import { nameKey } from './categories.ts';

export interface RecurringSource {
  categoryId: string;
  categoryName: string;
  amount: number;
  date: string; // YYYY-MM-DD
  description: string;
  paymentMethod?: string;
  isRecurring?: boolean;
  isEmi?: boolean;
}

export interface RecurringCopy {
  categoryId: string;
  amount: number;
  date: string;
  description: string;
  paymentMethod?: string;
}

/** The same day in another month, or that month's last day when it is shorter. */
export function sameDayIn(month: string, date: string): string {
  const [y, m] = month.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const day = Math.min(Number(date.slice(8, 10)), lastDay);
  return `${month}-${String(day).padStart(2, '0')}`;
}

const billKey = (e: { categoryName: string; description: string }) =>
  `${nameKey(e.categoryName)}|${nameKey(e.description)}`;

/**
 * Last month's recurring bills that this month does not have yet. A bill counts as present when
 * this month already has an entry with the same category name and note, so a rent typed in by
 * hand is not doubled.
 */
export function planRecurringCopies(
  lastMonth: RecurringSource[],
  thisMonth: RecurringSource[],
  month: string,
): RecurringCopy[] {
  const present = new Set(thisMonth.map(billKey));
  const copies: RecurringCopy[] = [];
  for (const e of lastMonth) {
    if (!e.isRecurring || e.isEmi || present.has(billKey(e))) continue;
    present.add(billKey(e));
    copies.push({
      categoryId: e.categoryId,
      amount: e.amount,
      date: sameDayIn(month, e.date),
      description: e.description,
      paymentMethod: e.paymentMethod,
    });
  }
  return copies;
}
