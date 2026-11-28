'use client';

import { formatINR } from '@/context/StoreContext';
import Section from '@/components/ui/Section';
import type { Metrics, RolloverRow } from '@/lib/analytics';

export default function MonthLedger({
  months,
  timeline,
  onOpen,
}: {
  months: Metrics['monthlyLedger'];
  timeline: RolloverRow[];
  onOpen: (month: string) => void;
}) {
  const byMonth = new Map(timeline.map((r) => [r.month, r]));

  return (
    <Section title="Month by month">
      <ul>
        {months.map((m) => {
          const row = byMonth.get(m.month);
          const budget = row?.effectiveBudget ?? null;
          const over = budget !== null && budget > 0 && m.total > budget;
          const details = [
            `${m.count} entr${m.count === 1 ? 'y' : 'ies'}`,
            m.emi > 0 ? `EMIs ${formatINR(m.emi)}` : null,
            budget !== null ? `budget ${formatINR(budget)}` : null,
            row?.salary != null ? `salary ${formatINR(row.salary)}` : null,
          ].filter(Boolean);
          return (
            <li key={m.month}>
              <button
                type="button"
                onClick={() => onOpen(m.month)}
                className="row hover:bg-track/40 w-full text-left"
              >
                <span className="min-w-0">
                  <span className="block font-serif text-xl">{m.title}</span>
                  <span className="text-muted block text-xs">{details.join(' · ')}</span>
                </span>
                <span className="shrink-0 text-right tabular-nums">
                  <span className="block">{formatINR(m.total)}</span>
                  {over && (
                    <span className="text-accent block text-xs font-semibold">
                      Over by {formatINR(m.total - budget)}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
