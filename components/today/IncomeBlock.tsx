'use client';

import { useStore } from '@/context/StoreContext';
import Section from '@/components/ui/Section';
import Bar from '@/components/ui/Bar';
import Button from '@/components/ui/Button';

export default function IncomeBlock({ onEdit }: { onEdit: () => void }) {
  const { salary, netSavings, savingsRate, formatINR } = useStore();
  const edit = (
    <Button variant="text" className="-mr-4" onClick={onEdit}>
      {salary !== null ? 'Edit' : 'Add'}
    </Button>
  );

  if (salary === null) {
    return (
      <Section title="Income" action={edit}>
        <p className="text-muted py-2">Add your salary to track how much you save.</p>
      </Section>
    );
  }

  const rate = savingsRate ?? 0;
  return (
    <Section title="Income" action={edit}>
      <div className="grid grid-cols-2 py-2">
        <div>
          <p className="label">Salary</p>
          <p className="figure mt-1 text-4xl tabular-nums">{formatINR(salary)}</p>
        </div>
        <div className="border-ink border-l pl-4">
          <p className="label">Saved</p>
          <p className={`figure mt-1 text-4xl tabular-nums ${rate < 0 ? 'text-accent' : ''}`}>
            {rate < 0 ? 'Deficit' : `${rate}%`}
          </p>
        </div>
      </div>
      <Bar value={Math.max(0, rate)} max={100} label="Share of salary saved" className="mt-2" />
      <p className="text-muted mt-2 text-sm tabular-nums">
        {(netSavings ?? 0) >= 0
          ? `${formatINR(netSavings ?? 0)} saved so far`
          : `${formatINR(-(netSavings ?? 0))} more spent than earned`}
      </p>
    </Section>
  );
}
