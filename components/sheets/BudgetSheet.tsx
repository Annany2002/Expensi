'use client';

import { useState, type FormEvent } from 'react';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { monthTitle } from '@/lib/month';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import { AmountInput } from '@/components/ui/Field';

function BudgetForm({ onClose }: { onClose: () => void }) {
  const { monthlyBudget, setMonthlyBudget, selectedMonth, formatINR } = useStore();
  const { toast } = useToast();
  const [value, setValue] = useState(monthlyBudget !== null ? String(monthlyBudget) : '');
  const [saving, setSaving] = useState(false);
  const title = monthTitle(selectedMonth);

  const save = async (amount: number | null) => {
    setSaving(true);
    try {
      await setMonthlyBudget(amount);
      if (amount !== null) toast.success('Budget saved', `${formatINR(amount)} for ${title}`);
      else toast.info('Budget removed', `No budget for ${title}`);
      onClose();
    } catch {
      toast.error('Could not save the budget');
    } finally {
      setSaving(false);
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = value.trim() === '' ? null : parseFloat(value);
    save(parsed === null || isNaN(parsed) ? null : Math.max(0, parsed));
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <AmountInput
        data-autofocus
        aria-label={`Budget for ${title}`}
        placeholder="0"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <p className="text-muted text-sm">
        Your base budget for {title}. Leave it empty to remove the budget.
      </p>
      <div className="grid gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save budget'}
        </Button>
        {monthlyBudget !== null && monthlyBudget > 0 && (
          <Button variant="danger" disabled={saving} onClick={() => save(null)}>
            Remove budget
          </Button>
        )}
      </div>
    </form>
  );
}

export default function BudgetSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Monthly budget">
      <BudgetForm onClose={onClose} />
    </Sheet>
  );
}
