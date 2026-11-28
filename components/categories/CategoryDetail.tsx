'use client';

import { useMemo, useState } from 'react';
import { useStore, type Category, type Expense } from '@/context/StoreContext';
import { monthTitle, shortDate } from '@/lib/month';
import Bar from '@/components/ui/Bar';
import Button from '@/components/ui/Button';
import Section from '@/components/ui/Section';
import { inputClass } from '@/components/ui/Field';
import { useWide } from '@/components/ui/useWide';
import { useShell } from '@/components/shell/ShellContext';
import { Dot } from './ColorSwatches';
import EntrySheet from './EntrySheet';
import CategoryEditSheet from './CategoryEditSheet';
import type { Dragged } from './CategoriesView';

interface Props {
  category: Category;
  hiddenIds: string[];
  onDragStart: (d: Dragged) => void;
  onDragEnd: () => void;
  onMerge: () => void;
  onDelete: () => void;
}

export function entryMeta(e: Expense, extra?: string): string {
  const parts = [shortDate(e.date), extra, e.paymentMethod ?? 'UPI'];
  if (e.isEmi && e.emiDetails) {
    parts.push(`EMI ${e.emiDetails.installmentIndex}/${e.emiDetails.totalTenure}`);
  }
  if (e.isRecurring) parts.push('Recurring');
  return parts.filter(Boolean).join(' · ');
}

export default function CategoryDetail({
  category: c,
  hiddenIds,
  onDragStart,
  onDragEnd,
  onMerge,
  onDelete,
}: Props) {
  const { expenses, selectedMonth, formatINR } = useStore();
  const { openAddExpense } = useShell();
  const wide = useWide();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Expense | null>(null);
  const [editing, setEditing] = useState(false);

  const entries = useMemo(
    () =>
      expenses.filter((e) => e.categoryId === c.id).sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, c.id],
  );

  const shown = useMemo(() => {
    const visible = entries.filter((e) => !hiddenIds.includes(e.id));
    const q = query.trim().toLowerCase();
    if (!q) return visible;
    return visible.filter(
      (e) =>
        e.description.toLowerCase().includes(q) ||
        String(e.amount).includes(q) ||
        e.date.includes(q) ||
        (e.paymentMethod?.toLowerCase().includes(q) ?? false),
    );
  }, [entries, hiddenIds, query]);

  const monthTotal = expenses.reduce((s, e) => s + e.amount, 0);
  const share = monthTotal > 0 && c.spent > 0 ? Math.round((c.spent / monthTotal) * 100) : 0;
  const hasLimit = c.limit > 0;
  const pct = hasLimit ? (c.spent / c.limit) * 100 : 0;
  const over = hasLimit && c.spent > c.limit;

  return (
    <article>
      <p className="kicker flex items-center gap-2">
        <Dot color={c.color} />
        {c.name} · {monthTitle(selectedMonth)}
      </p>
      <p className="figure mt-2 text-6xl tabular-nums">{formatINR(c.spent)}</p>
      {hasLimit ? (
        <>
          <p className="text-muted mt-2 font-serif text-lg italic">
            of {formatINR(c.limit)} · {Math.round(pct)}% used · {share}% of this month
          </p>
          <Bar value={c.spent} max={c.limit} label={`${c.name} limit used`} className="mt-4" />
          <p className={`mt-2 text-sm ${over ? 'text-accent font-semibold' : 'text-muted'}`}>
            {over
              ? `Over by ${formatINR(c.spent - c.limit)}`
              : `${formatINR(c.limit - c.spent)} left`}
          </p>
        </>
      ) : (
        <p className="text-muted mt-2 font-serif text-lg italic">
          No limit · {share}% of this month
        </p>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Button onClick={() => openAddExpense(c.id)}>Add expense</Button>
        <Button variant="outline" onClick={() => setEditing(true)}>
          Edit
        </Button>
        <Button variant="outline" onClick={onMerge}>
          Merge
        </Button>
        <Button variant="outline" onClick={onDelete}>
          Delete
        </Button>
      </div>

      <Section title={`Entries (${shown.length})`} className="mt-10">
        {entries.length > 0 && (
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter entries"
            aria-label="Filter entries"
            className={`${inputClass} mb-1`}
          />
        )}
        {shown.length === 0 ? (
          <p className="text-muted py-8 text-center text-sm">
            {entries.length === 0
              ? `No entries in ${c.name} for ${monthTitle(selectedMonth)}.`
              : 'Nothing matches that filter.'}
          </p>
        ) : (
          <ul>
            {shown.map((e) => (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => setOpen(e)}
                  draggable={wide}
                  onDragStart={(ev) => {
                    ev.dataTransfer.setData('text/plain', e.id);
                    ev.dataTransfer.effectAllowed = 'move';
                    onDragStart({ type: 'expense', expense: e });
                  }}
                  onDragEnd={onDragEnd}
                  className="row hover:bg-track/40 w-full text-left"
                >
                  <span className="min-w-0">
                    <span className="block truncate">{e.description}</span>
                    <span className="text-muted block text-xs">{entryMeta(e)}</span>
                  </span>
                  <span className="shrink-0 tabular-nums">{formatINR(e.amount)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <EntrySheet expense={open} onClose={() => setOpen(null)} />
      <CategoryEditSheet category={c} open={editing} onClose={() => setEditing(false)} />
    </article>
  );
}
