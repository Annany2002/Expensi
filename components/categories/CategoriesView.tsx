'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useStore, type Category, type Expense } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { ScreenSkeleton } from '@/components/ui/Skeleton';
import Empty from '@/components/ui/Empty';
import CategoryList from './CategoryList';
import CategoryDetail from './CategoryDetail';
import MergeSheet, { type MergeState } from './MergeSheet';

export type Dragged =
  { type: 'expense'; expense: Expense } | { type: 'category'; category: Category };

export default function CategoriesView({ selectedId }: { selectedId?: string }) {
  const { categories, loading, initialLoading, editExpense } = useStore();
  const { toast } = useToast();
  const [dragged, setDragged] = useState<Dragged | null>(null);
  const [movingIds, setMovingIds] = useState<string[]>([]);
  const [merge, setMerge] = useState<MergeState>(null);

  if (initialLoading || loading) return <ScreenSkeleton />;

  const detailId = selectedId ?? categories[0]?.id;
  const detail = categories.find((c) => c.id === detailId);

  const handleDrop = async (target: Category) => {
    const item = dragged;
    setDragged(null);
    if (!item) return;
    if (item.type === 'category') {
      if (item.category.id !== target.id) {
        setMerge({ mode: 'confirm', source: item.category, target });
      }
      return;
    }
    const { expense } = item;
    if (expense.categoryId === target.id) return;
    setMovingIds((ids) => [...ids, expense.id]);
    try {
      await editExpense(expense.id, { categoryId: target.id });
      toast.success(`Moved to ${target.name}`, `"${expense.description}" moved to ${target.name}`);
    } catch {
      toast.error('Could not move the entry');
    } finally {
      setMovingIds((ids) => ids.filter((id) => id !== expense.id));
    }
  };

  return (
    <div className="lg:grid lg:grid-cols-[20rem_1fr] lg:items-start lg:gap-12">
      <div className={selectedId ? 'hidden lg:block' : ''}>
        <CategoryList
          selectedId={detail?.id}
          dragged={dragged}
          onDragStart={setDragged}
          onDragEnd={() => setDragged(null)}
          onDrop={handleDrop}
        />
      </div>

      <div className={selectedId ? '' : 'hidden lg:block'}>
        {selectedId && (
          <Link
            href="/categories"
            className="label hover:text-ink -mt-2 mb-3 inline-flex min-h-11 items-center lg:hidden"
          >
            ‹ All categories
          </Link>
        )}
        {detail ? (
          <CategoryDetail
            key={detail.id}
            category={detail}
            hiddenIds={movingIds}
            onDragStart={setDragged}
            onDragEnd={() => setDragged(null)}
            onMerge={() => setMerge({ mode: 'pick', source: detail })}
            onDelete={() => setMerge({ mode: 'delete', source: detail })}
          />
        ) : selectedId ? (
          <Empty title="Not in this month">
            <p>This category belongs to another month.</p>
            <Link href="/categories" className="text-ink mt-3 inline-block underline">
              See this month&apos;s categories
            </Link>
          </Empty>
        ) : null}
      </div>

      <MergeSheet state={merge} onChange={setMerge} />
    </div>
  );
}
