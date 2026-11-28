export interface Runway {
  daysInMonth: number;
  dayOfCalc: number;
  daysRemaining: number;
  dailyAverage: number;
  projectedSpend: number;
  remainingBudget: number;
  safeDailyAllowance: number;
  isPaceOver: boolean;
  projectedOverspend: number;
  dailyPaceDiff: number;
  exhaustionDays: number | null;
  exhaustionDayFormatted: string | null;
  isCurrentMonth: boolean;
}

export function computeRunway(
  budget: number | null,
  spent: number,
  month: string,
  now = new Date(),
): Runway | null {
  if (!budget || budget <= 0) return null;

  const [year, mon] = month.split('-').map(Number);
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === mon;
  const daysInMonth = new Date(year, mon, 0).getDate();
  const dayOfCalc = isCurrentMonth ? Math.max(1, now.getDate()) : daysInMonth;

  const daysRemaining = Math.max(0, daysInMonth - dayOfCalc);
  const dailyAverage = spent / dayOfCalc;
  const projectedSpend = isCurrentMonth ? spent + dailyAverage * daysRemaining : spent;
  const remainingBudget = budget - spent;
  const safeDailyAllowance =
    daysRemaining > 0 ? Math.max(0, remainingBudget / daysRemaining) : remainingBudget;

  const exhaustionDays =
    dailyAverage > 0 && remainingBudget > 0
      ? Math.floor(remainingBudget / dailyAverage)
      : remainingBudget <= 0
        ? 0
        : null;
  const exhaustionDate =
    exhaustionDays !== null && isCurrentMonth
      ? new Date(year, mon - 1, dayOfCalc + exhaustionDays)
      : null;

  return {
    daysInMonth,
    dayOfCalc,
    daysRemaining,
    dailyAverage,
    projectedSpend,
    remainingBudget,
    safeDailyAllowance,
    isPaceOver: projectedSpend > budget,
    projectedOverspend: Math.max(0, projectedSpend - budget),
    dailyPaceDiff: Math.max(0, dailyAverage - safeDailyAllowance),
    exhaustionDays,
    exhaustionDayFormatted: exhaustionDate
      ? exhaustionDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      : null,
    isCurrentMonth,
  };
}
