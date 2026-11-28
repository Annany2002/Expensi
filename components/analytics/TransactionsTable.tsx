'use client';

import { useMemo, useState } from 'react';
import { formatINR, type Category, type Expense } from '@/context/StoreContext';
import { monthShort, shortDate } from '@/lib/month';
import { PAYMENT_MODES, paidWith } from '@/lib/analytics';
import Section from '@/components/ui/Section';
import { Label, inputClass } from '@/components/ui/Field';
import { Dot } from '@/components/categories/ColorSwatches';

const SORTS = {
  newest: { label: 'Newest first', by: (a: Expense, b: Expense) => b.date.localeCompare(a.date) },
  oldest: { label: 'Oldest first', by: (a: Expense, b: Expense) => a.date.localeCompare(b.date) },
  largest: { label: 'Largest first', by: (a: Expense, b: Expense) => b.amount - a.amount },
  smallest: { label: 'Smallest first', by: (a: Expense, b: Expense) => a.amount - b.amount },
};
type Sort = keyof typeof SORTS;

const selectClass = `${inputClass} bg-paper`;

export default function TransactionsTable({
  expenses,
  categories,
  onOpen,
}: {
  expenses: Expense[];
  categories: Category[];
  onOpen: (e: Expense) => void;
}) {
  const [query, setQuery] = useState('');
  const [month, setMonth] = useState('all');
  const [categoryName, setCategoryName] = useState('all');
  const [mode, setMode] = useState('all');
  const [sort, setSort] = useState<Sort>('newest');

  const categoryById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories]);
  const months = useMemo(
    () => [...new Set(expenses.map((e) => e.month))].sort().reverse(),
    [expenses],
  );
  // Categories are stored per month, so the same name repeats; filter by name instead.
  const categoryNames = useMemo(
    () => [...new Set(categories.map((c) => c.name))].sort((a, b) => a.localeCompare(b)),
    [categories],
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses
      .filter((e) => {
        const cat = categoryById.get(e.categoryId)?.name ?? 'Uncategorised';
        if (month !== 'all' && e.month !== month) return false;
        if (categoryName !== 'all' && cat !== categoryName) return false;
        if (mode !== 'all' && paidWith(e) !== mode) return false;
        if (!q) return true;
        return [e.description, cat, String(e.amount), e.date, paidWith(e)].some((s) =>
          s.toLowerCase().includes(q),
        );
      })
      .sort(SORTS[sort].by);
  }, [expenses, categoryById, query, month, categoryName, mode, sort]);

  const filters = [
    {
      id: 'f-month',
      label: 'Month',
      value: month,
      set: setMonth,
      options: [['all', 'All months'], ...months.map((m) => [m, monthShort(m)])],
    },
    {
      id: 'f-category',
      label: 'Category',
      value: categoryName,
      set: setCategoryName,
      options: [['all', 'All categories'], ...categoryNames.map((n) => [n, n])],
    },
    {
      id: 'f-mode',
      label: 'Paid with',
      value: mode,
      set: setMode,
      options: [['all', 'Any method'], ...PAYMENT_MODES.map((m) => [m, m])],
    },
    {
      id: 'f-sort',
      label: 'Order',
      value: sort,
      set: (v: string) => setSort(v as Sort),
      options: Object.entries(SORTS).map(([k, s]) => [k, s.label]),
    },
  ];

  return (
    <Section
      title="Every entry"
      action={
        <span className="label" aria-live="polite">
          {rows.length} of {expenses.length}
        </span>
      }
    >
      <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-3 md:grid-cols-5">
        <div className="col-span-2 md:col-span-1">
          <Label htmlFor="f-search">Search</Label>
          <input
            id="f-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Note, amount, date"
            className={inputClass}
          />
        </div>
        {filters.map((f) => (
          <div key={f.id}>
            <Label htmlFor={f.id}>{f.label}</Label>
            <select
              id={f.id}
              value={f.value}
              onChange={(e) => f.set(e.target.value)}
              className={selectClass}
            >
              {f.options.map(([value, text]) => (
                <option key={value} value={value}>
                  {text}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <table className="mt-6 w-full text-sm">
        <thead className="label">
          <tr className="border-ink border-b-2">
            <th className="hidden py-2 pr-4 text-left font-normal md:table-cell">Date</th>
            <th className="py-2 pr-4 text-left font-normal">Description</th>
            <th className="hidden py-2 pr-4 text-left font-normal md:table-cell">Category</th>
            <th className="hidden py-2 pr-4 text-left font-normal md:table-cell">Paid with</th>
            <th className="py-2 text-right font-normal">Amount</th>
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={5} className="text-muted py-10 text-center">
                No entries match these filters.
              </td>
            </tr>
          ) : (
            rows.map((e) => {
              const cat = categoryById.get(e.categoryId);
              const date = `${shortDate(e.date)} ${e.date.slice(0, 4)}`;
              const emi = e.isEmi
                ? `EMI${e.emiDetails ? ` ${e.emiDetails.installmentIndex}/${e.emiDetails.totalTenure}` : ''}`
                : null;
              return (
                <tr key={e.id} className="border-rule hover:bg-track/40 border-b">
                  <td className="hidden py-2 pr-4 whitespace-nowrap tabular-nums md:table-cell">
                    {date}
                  </td>
                  <td className="max-w-0 py-0 pr-4">
                    <button
                      type="button"
                      onClick={() => onOpen(e)}
                      className="block min-h-11 w-full py-2 text-left"
                    >
                      <span className="block truncate">
                        {e.description}
                        {emi && <span className="label ml-2">{emi}</span>}
                      </span>
                      <span className="text-muted block truncate text-xs md:hidden">
                        {date} · {cat?.name ?? 'Uncategorised'} · {paidWith(e)}
                      </span>
                    </button>
                  </td>
                  <td className="hidden py-2 pr-4 md:table-cell">
                    <span className="flex items-center gap-2">
                      <Dot color={cat?.color ?? ''} />
                      {cat?.name ?? 'Uncategorised'}
                    </span>
                  </td>
                  <td className="hidden py-2 pr-4 md:table-cell">{paidWith(e)}</td>
                  <td className="py-2 text-right whitespace-nowrap tabular-nums">
                    {formatINR(e.amount)}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </Section>
  );
}
