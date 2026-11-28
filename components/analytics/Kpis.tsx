import { formatINR } from '@/context/StoreContext';
import type { Metrics } from '@/lib/analytics';

export default function Kpis({ metrics: m }: { metrics: Metrics }) {
  const cells = [
    { label: 'Total spent', value: formatINR(m.totalSpent), note: 'All time' },
    { label: 'Months', value: String(m.monthsCount), note: 'With entries' },
    {
      label: 'Average a month',
      value: formatINR(Math.round(m.avgMonthlySpend)),
      note: 'Across those months',
    },
    { label: 'Entries', value: String(m.totalTransactions), note: 'Recorded' },
    {
      label: 'Average entry',
      value: formatINR(Math.round(m.avgPerTransaction)),
      note: 'Per entry',
    },
    {
      label: 'Largest entry',
      value: formatINR(m.largestExpense.amount),
      note: m.largestExpense.description,
    },
  ];
  return (
    <div className="border-ink overflow-hidden border-y-2">
      <dl className="bg-rule -ml-4 grid w-[calc(100%+1rem)] grid-cols-2 gap-px lg:grid-cols-3">
        {cells.map((c) => (
          <div key={c.label} className="bg-paper min-w-0 py-4 pr-3 pl-4">
            <dt className="label">{c.label}</dt>
            <dd className="figure mt-1 text-3xl tabular-nums sm:text-4xl">{c.value}</dd>
            <dd className="text-muted mt-1 truncate text-sm">{c.note}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
