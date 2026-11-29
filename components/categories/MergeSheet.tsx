'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, type Category } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import { Dot } from './ColorSwatches';
import { monthTitle } from '@/lib/month';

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
  const { allCategories, allExpenses, mergeCategory, deleteCategory, selectedMonth } = useStore();
  const { toast } = useToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const { source } = state;
  const sourceEntries = allExpenses.filter((e) => e.categoryId === source.id);
  const n = sourceEntries.length;
  const months = new Set(sourceEntries.map((e) => e.month)).size;
  const entriesLabel = `${n} entr${n === 1 ? 'y' : 'ies'}`;
  const acrossLabel = months > 1 ? ` across ${months} months` : '';

  if (state.mode === 'pick') {
    const targets = allCategories.filter((c) => c.id !== source.id);
    if (targets.length === 0) {
      return <p className="text-muted">There are no other categories.</p>;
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
      setBusy(true);
      try {
        await mergeCategory(source.id, target.id);
        toast.success('Categories merged', `${source.name} is now part of ${target.name}`);
        onChange(null);
        router.push(`/categories/${target.id}`);
      } catch (err) {
        toast.error('Could not merge', err instanceof Error ? err.message : undefined);
      } finally {
        setBusy(false);
      }
    };
    return (
      <div className="space-y-5">
        <p>
          Move all {entriesLabel}
          {acrossLabel} from <strong>{source.name}</strong> into <strong>{target.name}</strong>,
          then remove {source.name}?
        </p>
        <div className="grid gap-2">
          <Button disabled={busy} onClick={merge}>
            {busy ? 'Merging…' : 'Merge'}
          </Button>
          <Button variant="outline" onClick={() => onChange(null)}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  const monthName = monthTitle(selectedMonth);
  const here = sourceEntries.filter((e) => e.month === selectedMonth).length;
  const hereLabel =
    here === 0
      ? 'It has no entries this month'
      : `Its ${here} entr${here === 1 ? 'y' : 'ies'} in ${monthName} will be deleted`;
  const remove = async () => {
    setBusy(true);
    try {
      await deleteCategory(source.id);
      toast.success('Category removed', `${source.name} no longer shows from ${monthName} on`);
      onChange(null);
      router.push('/categories');
    } catch (err) {
      toast.error('Could not delete the category', err instanceof Error ? err.message : undefined);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="space-y-5">
      <p>
        Remove <strong>{source.name}</strong> from {monthName} onward? {hereLabel}. Earlier months,
        and any later month with entries, keep it.
      </p>
      <div className="grid gap-2">
        <Button variant="danger" disabled={busy} onClick={remove}>
          {busy ? 'Removing…' : 'Remove category'}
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
        ? 'Merge categories?'
        : 'Remove category?';
  return (
    <Sheet open={state !== null} onClose={() => onChange(null)} title={title}>
      {state && <Body state={state} onChange={onChange} />}
    </Sheet>
  );
}
