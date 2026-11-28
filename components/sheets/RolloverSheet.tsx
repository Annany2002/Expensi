'use client';

import type { ReactNode } from 'react';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { monthTitle } from '@/lib/month';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';

function Line({ label, value, total }: { label: string; value: ReactNode; total?: boolean }) {
  return (
    <div
      className={`flex justify-between gap-4 py-2 ${
        total ? 'border-ink border-t-2 font-semibold' : 'border-rule border-b'
      }`}
    >
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}

function Breakdown({ onClose }: { onClose: () => void }) {
  const {
    previousMonthSurplus: prev,
    monthlyBudget,
    effectiveBudget,
    enableRollover,
    toggleRollover,
    selectedMonth,
    formatINR,
  } = useStore();
  const { toast } = useToast();

  const prevName = prev?.monthName ?? 'Last month';
  const prevBase = prev?.baseBudget ?? 0;
  const prevIn = prev?.rolloverIn ?? 0;
  const prevTotal = prev?.budget ?? prevBase;
  const prevSpent = prev?.spent ?? 0;
  const surplus = prev?.surplus ?? 0;
  const thisMonth = monthTitle(selectedMonth);

  const toggle = () => {
    toggleRollover();
    if (enableRollover) {
      toast.info('Rollover paused', 'Only the base budget applies');
    } else {
      toast.success('Rollover on', `${formatINR(surplus)} carried from ${prevName}`);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="kicker mb-1">{prevName}</p>
        <Line label="Base budget" value={formatINR(prevBase)} />
        {prevIn > 0 && <Line label="Carried in" value={`+${formatINR(prevIn)}`} />}
        <Line label="Available" value={formatINR(prevTotal)} />
        <Line label="Spent" value={`−${formatINR(prevSpent)}`} />
        <Line label="Unspent" value={formatINR(surplus)} total />
      </div>
      <div>
        <p className="kicker mb-1">{thisMonth}</p>
        <Line label="Base budget" value={formatINR(monthlyBudget ?? 0)} />
        <Line
          label={`Carried from ${prevName}`}
          value={enableRollover ? `+${formatINR(surplus)}` : '₹0, paused'}
        />
        <Line
          label="Budget this month"
          value={formatINR(effectiveBudget ?? monthlyBudget ?? 0)}
          total
        />
      </div>
      <div className="grid gap-2">
        <Button variant="outline" onClick={toggle}>
          {enableRollover ? 'Pause rollover' : 'Turn rollover on'}
        </Button>
        <Button onClick={onClose}>Done</Button>
      </div>
    </div>
  );
}

export default function RolloverSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Rollover">
      <Breakdown onClose={onClose} />
    </Sheet>
  );
}
