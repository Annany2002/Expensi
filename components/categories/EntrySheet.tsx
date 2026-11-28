'use client';

import { useState, type FormEvent } from 'react';
import { useStore, type Expense } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { AmountInput, Label, inputClass } from '@/components/ui/Field';
import { Dot } from './ColorSwatches';
import { EMI_TENURES } from './constants';
import { PAYMENT_METHODS } from '@/lib/payment';
import { entryMeta } from './CategoryDetail';
import { shortDate } from '@/lib/month';

type Mode = 'menu' | 'edit' | 'convert' | 'move' | 'delete';

const TITLES: Record<Exclude<Mode, 'menu'>, string> = {
  edit: 'Edit entry',
  convert: 'Split as EMI',
  move: 'Move to',
  delete: 'Delete entry',
};

function useAction(onDone: () => void) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const run = async (work: () => Promise<void>) => {
    setBusy(true);
    try {
      await work();
      onDone();
    } catch {
      toast.error('Something went wrong', 'Please try again');
    } finally {
      setBusy(false);
    }
  };
  return { busy, run };
}

function EditForm({ expense, onDone }: { expense: Expense; onDone: () => void }) {
  const { editExpense } = useStore();
  const { toast } = useToast();
  const { busy, run } = useAction(onDone);
  const [amount, setAmount] = useState(String(expense.amount));
  const [description, setDescription] = useState(expense.description);
  const [date, setDate] = useState(expense.date);
  const [method, setMethod] = useState(expense.paymentMethod || 'UPI');
  const [recurring, setRecurring] = useState(Boolean(expense.isRecurring));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = parseFloat(amount);
    if (isNaN(value) || value <= 0) {
      toast.warning('Enter an amount above zero');
      return;
    }
    run(async () => {
      await editExpense(expense.id, {
        amount: value,
        description: description || 'Expense',
        date,
        paymentMethod: method,
        isRecurring: recurring,
      });
      toast.success('Entry updated');
    });
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <AmountInput aria-label="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <div>
        <Label htmlFor="edit-note">Note</Label>
        <input
          id="edit-note"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <Label htmlFor="edit-date">Date</Label>
        <input
          id="edit-date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <Label>Paid with</Label>
        {expense.isEmi && <p className="text-muted mb-2 text-sm">EMIs are paid by card.</p>}
        <div className="flex flex-wrap gap-2">
          {!expense.isEmi &&
            PAYMENT_METHODS.map((m) => (
              <Chip key={m} selected={m === method} onClick={() => setMethod(m)}>
                {m}
              </Chip>
            ))}
          <Chip selected={recurring} onClick={() => setRecurring((v) => !v)}>
            Recurring bill
          </Chip>
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  );
}

function ConvertForm({ expense, onDone }: { expense: Expense; onDone: () => void }) {
  const { createEmiSchedule, deleteExpense, formatINR } = useStore();
  const { toast } = useToast();
  const { busy, run } = useAction(onDone);
  const [tenure, setTenure] = useState(6);

  const convert = () =>
    run(async () => {
      await createEmiSchedule({
        categoryId: expense.categoryId,
        description: expense.description,
        startDate: expense.date,
        totalAmount: expense.amount,
        tenure,
      });
      await deleteExpense(expense.id);
      toast.success('Split into EMI', `${tenure} monthly instalments`);
    });

  return (
    <div className="space-y-5">
      <p>
        Split {formatINR(expense.amount)} into monthly instalments, starting{' '}
        {shortDate(expense.date)}.
      </p>
      <div>
        <Label>Months</Label>
        <div className="flex flex-wrap gap-2">
          {EMI_TENURES.map((t) => (
            <Chip key={t} selected={t === tenure} onClick={() => setTenure(t)}>
              {t} mo
            </Chip>
          ))}
        </div>
        <p className="text-muted mt-2 text-sm">
          {formatINR(Math.round(expense.amount / tenure))} a month
        </p>
      </div>
      <Button className="w-full" disabled={busy} onClick={convert}>
        {busy ? 'Splitting…' : `Split into ${tenure} months`}
      </Button>
    </div>
  );
}

function MoveList({ expense, onDone }: { expense: Expense; onDone: () => void }) {
  const { categories, editExpense } = useStore();
  const { toast } = useToast();
  const { busy, run } = useAction(onDone);
  const targets = categories.filter((c) => c.id !== expense.categoryId);

  if (targets.length === 0) {
    return <p className="text-muted">There are no other categories this month.</p>;
  }
  return (
    <ul>
      {targets.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(async () => {
                await editExpense(expense.id, { categoryId: c.id });
                toast.success(`Moved to ${c.name}`);
              })
            }
            className="row hover:bg-track/40 w-full text-left"
          >
            <span className="flex items-center gap-2">
              <Dot color={c.color} />
              {c.name}
            </span>
            <span aria-hidden="true" className="text-muted">
              →
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function useDeleteWithUndo(onDone: () => void) {
  const { addExpense, deleteExpense } = useStore();
  const { addToast } = useToast();
  return async (expense: Expense) => {
    onDone();
    await deleteExpense(expense.id);
    addToast({
      type: 'info',
      title: 'Entry deleted',
      description: expense.description,
      duration: 6000,
      action: {
        label: 'Undo',
        onClick: () =>
          addExpense({
            categoryId: expense.categoryId,
            amount: expense.amount,
            date: expense.date,
            description: expense.description,
            paymentMethod: expense.paymentMethod,
            isRecurring: expense.isRecurring,
          }),
      },
    });
  };
}

/** Only EMI instalments get this question; other entries are deleted with Undo. */
function DeleteConfirm({
  expense,
  onDone,
  onKeep,
}: {
  expense: Expense;
  onDone: () => void;
  onKeep: () => void;
}) {
  const { deleteExpense } = useStore();
  const { toast } = useToast();
  const { busy, run } = useAction(onDone);
  const emi = expense.emiDetails;

  return (
    <div className="space-y-5">
      <p>
        {emi
          ? `This is instalment ${emi.installmentIndex} of ${emi.totalTenure}. Delete just this month, or the whole plan?`
          : 'Delete just this month, or the whole EMI plan?'}
      </p>
      <div className="grid gap-2">
        <Button
          variant="danger"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await deleteExpense(expense.id, false);
              toast.success('Instalment deleted');
            })
          }
        >
          Delete this month only
        </Button>
        <Button
          variant="danger"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await deleteExpense(expense.id, true);
              toast.success('EMI plan deleted');
            })
          }
        >
          Delete whole EMI plan
        </Button>
        <Button variant="outline" onClick={onKeep}>
          Keep
        </Button>
      </div>
    </div>
  );
}

function Entry({
  expense,
  mode,
  setMode,
  onClose,
}: {
  expense: Expense;
  mode: Mode;
  setMode: (m: Mode) => void;
  onClose: () => void;
}) {
  const { formatINR } = useStore();
  const deleteWithUndo = useDeleteWithUndo(onClose);

  if (mode === 'edit') return <EditForm expense={expense} onDone={onClose} />;
  if (mode === 'convert') return <ConvertForm expense={expense} onDone={onClose} />;
  if (mode === 'move') return <MoveList expense={expense} onDone={onClose} />;
  if (mode === 'delete') {
    return <DeleteConfirm expense={expense} onDone={onClose} onKeep={() => setMode('menu')} />;
  }

  const actions: { label: string; mode: Mode; danger?: boolean }[] = [
    { label: 'Edit', mode: 'edit' },
    ...(expense.isEmi ? [] : [{ label: 'Split as EMI', mode: 'convert' as Mode }]),
    { label: 'Move to another category', mode: 'move' },
    { label: 'Delete', mode: 'delete', danger: true },
  ];

  return (
    <div>
      <p className="figure text-5xl tabular-nums">{formatINR(expense.amount)}</p>
      <p className="text-muted mt-2 text-sm">{entryMeta(expense)}</p>
      <ul className="border-rule mt-5 border-t">
        {actions.map((a) => (
          <li key={a.mode}>
            <button
              type="button"
              onClick={() =>
                a.mode === 'delete' && !expense.isEmi ? deleteWithUndo(expense) : setMode(a.mode)
              }
              className={`row hover:bg-track/40 w-full text-left ${a.danger ? 'text-accent' : ''}`}
            >
              {a.label}
              <span aria-hidden="true" className="text-muted">
                →
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function EntrySheet({
  expense,
  onClose,
}: {
  expense: Expense | null;
  onClose: () => void;
}) {
  const [mode, setMode] = useState<Mode>('menu');
  const close = () => {
    setMode('menu');
    onClose();
  };
  const title = mode === 'menu' ? (expense?.description ?? 'Entry') : TITLES[mode];

  return (
    <Sheet open={expense !== null} onClose={close} title={title}>
      {expense && <Entry expense={expense} mode={mode} setMode={setMode} onClose={close} />}
    </Sheet>
  );
}
