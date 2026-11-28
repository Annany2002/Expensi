'use client';

import { useStore } from '@/context/StoreContext';
import { currentMonth, monthTitle } from '@/lib/month';
import type { Runway } from '@/lib/budget';
import Bar from '@/components/ui/Bar';
import Button from '@/components/ui/Button';

interface Props {
  spent: number;
  budget: number | null;
  runway: Runway | null;
  onEditBudget: () => void;
  onOpenRollover: () => void;
}

export default function SpendHero({ spent, budget, runway, onEditBudget, onOpenRollover }: Props) {
  const { selectedMonth, previousMonthSurplus, enableRollover, formatINR } = useStore();
  const hasBudget = budget !== null && budget > 0;
  const remaining = hasBudget ? budget - spent : 0;
  const pct = hasBudget ? (spent / budget) * 100 : 0;
  const surplus = previousMonthSurplus?.surplus ?? 0;

  return (
    <section>
      <p className="kicker">
        {selectedMonth === currentMonth() ? 'This month' : monthTitle(selectedMonth)}
      </p>
      <p className="figure mt-2 text-[64px] tabular-nums sm:text-[80px]">{formatINR(spent)}</p>

      {hasBudget ? (
        <>
          <p
            className={`mt-3 font-serif text-xl italic ${remaining < 0 ? 'text-accent' : 'text-muted'}`}
          >
            {remaining < 0
              ? `Over budget by ${formatINR(-remaining)}`
              : runway && runway.daysRemaining > 0
                ? `${formatINR(remaining)} left · ${formatINR(Math.round(runway.safeDailyAllowance))} a day`
                : `${formatINR(remaining)} left`}
          </p>
          <Bar value={spent} max={budget} label="Budget used" className="mt-5" />
          <div className="mt-2 flex items-baseline justify-between gap-3">
            <span className="label">
              {Math.round(pct)}% of {formatINR(budget)}
            </span>
            <Button variant="text" className="-mr-4" onClick={onEditBudget}>
              Edit budget
            </Button>
          </div>
        </>
      ) : (
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-muted font-serif text-xl italic">No budget set for this month.</p>
          <Button variant="outline" onClick={onEditBudget}>
            Set a budget
          </Button>
        </div>
      )}

      {surplus > 0 && (
        <button
          type="button"
          onClick={onOpenRollover}
          className="row border-rule hover:bg-track/40 mt-3 w-full border-t text-left text-sm"
        >
          <span>
            +{formatINR(surplus)} carried from {previousMonthSurplus?.monthName}
          </span>
          <span className={enableRollover ? 'label text-ink' : 'label'}>
            {enableRollover ? 'On' : 'Paused'} →
          </span>
        </button>
      )}
    </section>
  );
}
