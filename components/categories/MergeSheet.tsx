'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, type Category } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { monthTitle } from '@/lib/month';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import { Dot } from './ColorSwatches';

export type MergeState =
  | { mode: 'pick'; source: Category }
  | { mode: 'confirm'; source: Category; target: Category }
  | { mode: 'delete'; source: Category }
  | null;

function Body({
  state,
  onChange,
}: {
  state: Exclude<MergeState, null>;
  onChange: (s: MergeState) => void;
}) {
  const { categories, expenses, selectedMonth, editExpense, deleteCategory } = useStore();
  const { toast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const { source } = state;
  const sourceEntries = expenses.filter((e) => e.categoryId === source.id);
  const n = sourceEntries.length;
  const entriesLabel = `${n} entr${n === 1 ? 'y' : 'ies'}`;

  if (state.mode === 'pick') {
    const targets = categories.filter((c) => c.id !== source.id);
    if (targets.length === 0) {
      return <p className="text-muted">There are no other categories this month.</p>;
    }
    return (
      <ul>
        {targets.map((c) => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onChange({ mode: 'confirm', source, target: c })}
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

  if (state.mode === 'confirm') {
    const { target } = state;
    const merge = async () => {
      if (n === 0) {
        toast.info(
          'Nothing to move',
          `${source.name} has no entries in ${monthTitle(selectedMonth)}`,
        );
        onChange(null);
        return;
      }
      setBusy(true);
      try {
        await Promise.all(sourceEntries.map((e) => editExpense(e.id, { categoryId: target.id })));
        toast.success(
          'Entries moved',
          `Moved ${entriesLabel} from ${source.name} to ${target.name}`,
        );
        onChange(null);
        router.push(`/categories/${target.id}`);
      } catch {
        toast.error('Could not move every entry');
      } finally {
        setBusy(false);
      }
    };
    return (
      <div className="space-y-5">
        <p>
          Move all {entriesLabel} from <strong>{source.name}</strong> into{' '}
          <strong>{target.name}</strong>? {source.name} stays, empty.
        </p>
        <div className="grid gap-2">
          <Button disabled={busy} onClick={merge}>
            {busy ? 'Moving…' : 'Move all'}
          </Button>
          <Button variant="outline" onClick={() => onChange(null)}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  const remove = async () => {
    setBusy(true);
    try {
      await deleteCategory(source.id);
      toast.success('Category deleted', `${source.name} and its entries were removed`);
      onChange(null);
      router.push('/categories');
    } catch {
      toast.error('Could not delete the category');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-5">
      <p>
        Delete <strong>{source.name}</strong> and its {entriesLabel}? This can&apos;t be undone.
      </p>
      <div className="grid gap-2">
        <Button variant="danger" disabled={busy} onClick={remove}>
          {busy ? 'Deleting…' : 'Delete category'}
        </Button>
        <Button variant="outline" onClick={() => onChange(null)}>
          Keep
        </Button>
      </div>
    </div>
  );
}

export default function MergeSheet({
  state,
  onChange,
}: {
  state: MergeState;
  onChange: (s: MergeState) => void;
}) {
  const title =
    state?.mode === 'pick'
      ? `Merge ${state.source.name} into…`
      : state?.mode === 'confirm'
        ? 'Move entries?'
        : 'Delete category?';
  return (
    <Sheet open={state !== null} onClose={() => onChange(null)} title={title}>
      {state && <Body state={state} onChange={onChange} />}
    </Sheet>
  );
}
