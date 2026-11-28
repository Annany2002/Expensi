'use client';

import { useStore } from '@/context/StoreContext';
import type { Runway } from '@/lib/budget';
import Section from '@/components/ui/Section';

export default function PaceBlock({ runway }: { runway: Runway }) {
  const { formatINR } = useStore();
  const status = runway.isPaceOver
    ? runway.exhaustionDayFormatted
      ? `At this pace the budget runs out on ${runway.exhaustionDayFormatted}.`
      : `${formatINR(Math.round(runway.dailyPaceDiff))} a day over a safe pace.`
    : 'On track.';

  return (
    <Section title="Pace">
      <div className="grid grid-cols-2 py-2">
        <div>
          <p className="label">Safe to spend a day</p>
          <p className="figure mt-1 text-4xl tabular-nums">
            {formatINR(Math.max(0, Math.round(runway.safeDailyAllowance)))}
          </p>
          <p className="text-muted mt-1 text-sm">
            {runway.daysRemaining > 0
              ? `${runway.daysRemaining} day${runway.daysRemaining === 1 ? '' : 's'} left`
              : 'Last day of the month'}
          </p>
        </div>
        <div className="border-ink border-l pl-4">
          <p className="label">You spend a day</p>
          <p className="figure mt-1 text-4xl tabular-nums">
            {formatINR(Math.round(runway.dailyAverage))}
          </p>
          <p className="text-muted mt-1 text-sm">on average</p>
        </div>
      </div>
      <p className={`mt-1 text-sm ${runway.isPaceOver ? 'text-accent font-semibold' : ''}`}>
        {status}
      </p>
    </Section>
  );
}
