'use client';

import { useState } from 'react';
import { useStore } from '@/context/StoreContext';
import { computeRunway } from '@/lib/budget';
import { ScreenSkeleton } from '@/components/ui/Skeleton';
import SpendHero from '@/components/today/SpendHero';
import IncomeBlock from '@/components/today/IncomeBlock';
import PaceBlock from '@/components/today/PaceBlock';
import AllTimeBlock from '@/components/today/AllTimeBlock';
import WhereItWent from '@/components/today/WhereItWent';
import LatestEntries from '@/components/today/LatestEntries';
import MonthCharts from '@/components/today/MonthCharts';
import BudgetSheet from '@/components/sheets/BudgetSheet';
import SalarySheet from '@/components/sheets/SalarySheet';
import RolloverSheet from '@/components/sheets/RolloverSheet';

export default function TodayPage() {
  const { initialLoading, loading, categories, effectiveBudget, monthlyBudget, selectedMonth } =
    useStore();
  const [sheet, setSheet] = useState<'budget' | 'salary' | 'rollover' | null>(null);

  if (initialLoading || loading) return <ScreenSkeleton />;

  const spent = categories.reduce((sum, c) => sum + c.spent, 0);
  const budget = effectiveBudget ?? monthlyBudget;
  const runway = computeRunway(budget, spent, selectedMonth);
  const close = () => setSheet(null);

  return (
    <div className="space-y-10">
      <div className="space-y-10 lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:space-y-0">
        <div className="space-y-10">
          <SpendHero
            spent={spent}
            budget={budget}
            runway={runway}
            onEditBudget={() => setSheet('budget')}
            onOpenRollover={() => setSheet('rollover')}
          />
          <IncomeBlock onEdit={() => setSheet('salary')} />
          {runway?.isCurrentMonth && <PaceBlock runway={runway} />}
          <AllTimeBlock spent={spent} />
        </div>
        <div className="space-y-10">
          <WhereItWent />
          <LatestEntries />
        </div>
      </div>
      <MonthCharts />

      <BudgetSheet open={sheet === 'budget'} onClose={close} />
      <SalarySheet open={sheet === 'salary'} onClose={close} />
      <RolloverSheet open={sheet === 'rollover'} onClose={close} />
    </div>
  );
}
