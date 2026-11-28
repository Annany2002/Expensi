'use client';

import { useState, type FormEvent } from 'react';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { monthTitle } from '@/lib/month';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { AmountInput } from '@/components/ui/Field';

function SalaryForm({ onClose }: { onClose: () => void }) {
  const { salary, defaultSalary, setSalary, selectedMonth, formatINR } = useStore();
  const { toast } = useToast();
  const [amount, setAmount] = useState(
    salary !== null ? String(salary) : defaultSalary !== null ? String(defaultSalary) : '',
  );
  const [asDefault, setAsDefault] = useState(true);
  const [saving, setSaving] = useState(false);
  const title = monthTitle(selectedMonth);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (amount.trim() !== '' && (isNaN(Number(amount)) || Number(amount) < 0)) {
      toast.error('Enter a valid salary');
      return;
    }
    const parsed = amount.trim() === '' ? null : Math.max(0, Number(amount));
    setSaving(true);
    try {
      await setSalary(parsed, asDefault);
      if (parsed !== null) {
        toast.success(
          'Salary saved',
          `${formatINR(parsed)} for ${title}${asDefault ? ', and as your default' : ''}`,
        );
      } else {
        toast.info('Salary removed');
      }
      onClose();
    } catch {
      toast.error('Could not save the salary');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <AmountInput
        data-autofocus
        aria-label={`Salary for ${title}`}
        placeholder="0"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />
      <p className="text-muted text-sm">
        Take-home pay for {title}. Leave it empty to stop tracking savings.
      </p>
      <div>
        <Chip selected={asDefault} onClick={() => setAsDefault((v) => !v)}>
          Use as my default salary
        </Chip>
        <p className="text-muted mt-2 text-sm">
          Fills in every new month. You can still change a single month.
        </p>
      </div>
      <Button type="submit" className="w-full" disabled={saving}>
        {saving ? 'Saving…' : 'Save salary'}
      </Button>
    </form>
  );
}

export default function SalarySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Salary">
      <SalaryForm onClose={onClose} />
    </Sheet>
  );
}
