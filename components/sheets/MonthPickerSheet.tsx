'use client';

import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { currentMonth, monthShort } from '@/lib/month';
import Sheet from '@/components/ui/Sheet';
import Chip from '@/components/ui/Chip';
import Button from '@/components/ui/Button';
import { Label } from '@/components/ui/Field';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function Picker({ onClose }: { onClose: () => void }) {
  const { selectedMonth, setSelectedMonth, stats, expenses } = useStore();
  const [year, setYear] = useState(() => Number(selectedMonth.slice(0, 4)));
  const today = currentMonth();

  const recorded = useMemo(() => {
    const set = new Set<string>(stats.recordedMonths ?? []);
    expenses.forEach((e) => set.add(e.month));
    return Array.from(set).sort().reverse();
  }, [stats.recordedMonths, expenses]);

  const pick = (month: string) => {
    setSelectedMonth(month);
    onClose();
  };

  return (
    <div className="space-y-6">
      {recorded.length > 0 && (
        <div>
          <Label>Months with entries</Label>
          <div className="flex flex-wrap gap-2">
            {recorded.map((m) => (
              <Chip key={m} selected={m === selectedMonth} onClick={() => pick(m)}>
                {monthShort(m)}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div>
        <div className="border-rule flex items-center justify-between border-b">
          <button
            type="button"
            onClick={() => setYear((y) => y - 1)}
            aria-label="Previous year"
            className="grid size-11 place-items-center"
          >
            <ChevronLeft size={18} />
          </button>
          <span className="font-serif text-3xl">{year}</span>
          <button
            type="button"
            onClick={() => setYear((y) => y + 1)}
            aria-label="Next year"
            className="grid size-11 place-items-center"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {MONTHS.map((name, i) => {
            const value = `${year}-${String(i + 1).padStart(2, '0')}`;
            const selected = value === selectedMonth;
            return (
              <button
                key={name}
                type="button"
                aria-pressed={selected}
                aria-current={value === today ? 'date' : undefined}
                onClick={() => pick(value)}
                className={`min-h-11 border text-sm ${
                  selected
                    ? 'border-ink bg-ink text-paper'
                    : value === today
                      ? 'border-rule border-b-accent border-b-2'
                      : 'border-rule hover:border-ink'
                }`}
              >
                {name}
              </button>
            );
          })}
        </div>
      </div>

      <Button variant="outline" className="w-full" onClick={() => pick(today)}>
        Go to this month
      </Button>
    </div>
  );
}

export default function MonthPickerSheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Choose month">
      <Picker onClose={onClose} />
    </Sheet>
  );
}
