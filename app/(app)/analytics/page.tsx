'use client';

import { useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, type Expense } from '@/context/StoreContext';
import { buildMetrics, buildRolloverTimeline } from '@/lib/analytics';
import { ScreenSkeleton } from '@/components/ui/Skeleton';
import Empty from '@/components/ui/Empty';
import Button from '@/components/ui/Button';
import { useShell } from '@/components/shell/ShellContext';
import Kpis from '@/components/analytics/Kpis';
import Charts from '@/components/analytics/Charts';
import MonthLedger from '@/components/analytics/MonthLedger';
import TransactionsTable from '@/components/analytics/TransactionsTable';

export default function AnalyticsPage() {
  const router = useRouter();
  const { openAddExpense } = useShell();
  const {
    initialLoading,
    allExpenses,
    allCategories,
    allBudgets,
    allSalaries,
    defaultSalary,
    enableRollover,
    setSelectedMonth,
  } = useStore();

  const metrics = useMemo(
    () => buildMetrics(allExpenses, allCategories),
    [allExpenses, allCategories],
  );
  const timeline = useMemo(
    () =>
      buildRolloverTimeline({
        expenses: allExpenses,
        budgets: allBudgets ?? {},
        salaries: allSalaries ?? {},
        defaultSalary,
        rollover: enableRollover,
      }),
    [allExpenses, allBudgets, allSalaries, defaultSalary, enableRollover],
  );

  if (initialLoading) return <ScreenSkeleton />;

  const openMonth = (month: string) => {
    setSelectedMonth(month);
    router.push('/');
  };
  const openEntry = (e: Expense) => {
    setSelectedMonth(e.month);
    router.push(`/categories/${e.categoryId}`);
  };

  return (
    <div className="space-y-10">
      <header>
        <p className="kicker">All months</p>
        <h1 className="figure mt-2 text-5xl sm:text-6xl">Analytics</h1>
      </header>

      {metrics ? (
        <>
          <Kpis metrics={metrics} />
          <Charts metrics={metrics} timeline={timeline} rollover={enableRollover} />
          <MonthLedger months={metrics.monthlyLedger} timeline={timeline} onOpen={openMonth} />
          <TransactionsTable expenses={allExpenses} categories={allCategories} onOpen={openEntry} />
        </>
      ) : (
        <Empty title="Nothing to analyse yet">
          <p>Add a few expenses and the trends appear here.</p>
          <Button className="mt-4" onClick={() => openAddExpense()}>
            Add expense
          </Button>
        </Empty>
      )}
    </div>
  );
}
