'use client';

import { useState, type FormEvent } from 'react';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { defaultExpenseDate } from '@/lib/month';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Empty from '@/components/ui/Empty';
import { AmountInput, Label, inputClass } from '@/components/ui/Field';
import { Dot } from '@/components/categories/ColorSwatches';
import { EMI_TENURES } from '@/components/categories/constants';
import { PAYMENT_METHODS, type PaymentMethod } from '@/lib/payment';

interface Props {
  open: boolean;
  initialCategoryId?: string;
  onClose: () => void;
  onNeedCategory: () => void;
}

function AddExpenseForm({ initialCategoryId, onClose, onNeedCategory }: Omit<Props, 'open'>) {
  const { categories, selectedMonth, addExpense, createEmiSchedule, formatINR } = useStore();
  const { toast } = useToast();

  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(() =>
    initialCategoryId && categories.some((c) => c.id === initialCategoryId)
      ? initialCategoryId
      : (categories[0]?.id ?? ''),
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(() => defaultExpenseDate(selectedMonth));
  const [isRecurring, setIsRecurring] = useState(false);
  const [isEmi, setIsEmi] = useState(false);
  const [tenure, setTenure] = useState(6);
  const [saving, setSaving] = useState(false);

  if (categories.length === 0) {
    return (
      <Empty title="No categories yet">
        <p>Expenses belong to a category. Create one first.</p>
        <Button
          className="mt-4"
          onClick={() => {
            onClose();
            onNeedCategory();
          }}
        >
          New category
        </Button>
      </Empty>
    );
  }

  const category = categories.find((c) => c.id === categoryId);
  const value = parseFloat(amount);
  const hasAmount = !isNaN(value) && value > 0;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!category) return;
    if (!hasAmount) {
      toast.warning('Enter an amount above zero');
      return;
    }
    const expenseDate = date || `${selectedMonth}-01`;
    setSaving(true);
    try {
      if (isEmi) {
        await createEmiSchedule({
          categoryId: category.id,
          description: description || 'EMI Purchase',
          startDate: expenseDate,
          totalAmount: value,
          tenure,
        });
        toast.success('EMI plan created', `${formatINR(value)} split across ${tenure} months`);
      } else {
        await addExpense({
          categoryId: category.id,
          amount: value,
          date: expenseDate,
          description: description || 'Expense',
          paymentMethod,
          isRecurring,
        });
        toast.success('Expense added', `${formatINR(value)} added to ${category.name}`);
      }
      onClose();
    } catch {
      toast.error('Could not add the expense');
    } finally {
      setSaving(false);
    }
  };

  const submitLabel = saving
    ? 'Saving…'
    : !hasAmount
      ? 'Add expense'
      : isEmi
        ? `Create ${tenure}-month EMI`
        : `Add ${formatINR(value)} to ${category?.name ?? ''}`;

  return (
    <form onSubmit={submit} className="space-y-5">
      <AmountInput
        data-autofocus
        aria-label={isEmi ? 'Total amount' : 'Amount'}
        placeholder="0"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
      />

      <div>
        <Label>Category</Label>
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          {categories.map((c) => (
            <Chip key={c.id} selected={c.id === categoryId} onClick={() => setCategoryId(c.id)}>
              <Dot color={c.color} />
              {c.name}
            </Chip>
          ))}
        </div>
      </div>

      {!isEmi && (
        <div>
          <Label>Paid with</Label>
          <div className="flex flex-wrap gap-2">
            {PAYMENT_METHODS.map((m) => (
              <Chip key={m} selected={m === paymentMethod} onClick={() => setPaymentMethod(m)}>
                {m}
              </Chip>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_11rem]">
        <div>
          <Label htmlFor="expense-note">Note</Label>
          <input
            id="expense-note"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What was it for?"
            className={inputClass}
          />
        </div>
        <div>
          <Label htmlFor="expense-date">{isEmi ? 'First payment' : 'Date'}</Label>
          <input
            id="expense-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {!isEmi && (
          <Chip selected={isRecurring} onClick={() => setIsRecurring((v) => !v)}>
            Recurring bill
          </Chip>
        )}
        <Chip selected={isEmi} onClick={() => setIsEmi((v) => !v)}>
          Split as EMI
        </Chip>
      </div>

      {isEmi && (
        <div>
          <Label>Months</Label>
          <div className="flex flex-wrap gap-2">
            {EMI_TENURES.map((t) => (
              <Chip key={t} selected={t === tenure} onClick={() => setTenure(t)}>
                {t} mo
              </Chip>
            ))}
          </div>
          {hasAmount && (
            <p className="text-muted mt-2 text-sm">
              {formatINR(Math.round(value / tenure))} a month for {tenure} months
            </p>
          )}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={saving}>
        {submitLabel}
      </Button>
    </form>
  );
}

export default function AddExpenseSheet({ open, onClose, ...rest }: Props) {
  return (
    <Sheet open={open} onClose={onClose} title="New expense">
      <AddExpenseForm onClose={onClose} {...rest} />
    </Sheet>
  );
}
