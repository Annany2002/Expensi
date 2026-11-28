'use client';

import { useState } from 'react';
import { useStore, type Category } from '@/context/StoreContext';
import Section from '@/components/ui/Section';
import Button from '@/components/ui/Button';
import Empty from '@/components/ui/Empty';
import { useWide } from '@/components/ui/useWide';
import { useShell } from '@/components/shell/ShellContext';
import CategoryRow from './CategoryRow';
import type { Dragged } from './CategoriesView';

interface Props {
  selectedId?: string;
  dragged: Dragged | null;
  onDragStart: (d: Dragged) => void;
  onDragEnd: () => void;
  onDrop: (target: Category) => void;
}

export default function CategoryList({
  selectedId,
  dragged,
  onDragStart,
  onDragEnd,
  onDrop,
}: Props) {
  const { categories, expenses } = useStore();
  const { openNewCategory } = useShell();
  const wide = useWide();
  const [overId, setOverId] = useState<string | null>(null);

  const action = (
    <Button variant="text" className="-mr-4" onClick={openNewCategory} aria-label="New category">
      + New
    </Button>
  );

  if (categories.length === 0) {
    return (
      <Section title="Categories" action={action}>
        <Empty title="No categories for this month">
          <Button className="mt-2" onClick={openNewCategory}>
            New category
          </Button>
        </Empty>
      </Section>
    );
  }

  const canDropOn = (c: Category) =>
    dragged !== null &&
    (dragged.type === 'expense'
      ? dragged.expense.categoryId !== c.id
      : dragged.category.id !== c.id);

  return (
    <Section title="Categories" action={action}>
      {categories.map((c) => {
        const dropTarget = overId === c.id && canDropOn(c);
        const dragProps = wide
          ? {
              draggable: true,
              onDragStart: (e: React.DragEvent) => {
                e.dataTransfer.setData('text/plain', c.id);
                e.dataTransfer.effectAllowed = 'move';
                onDragStart({ type: 'category', category: c });
              },
              onDragEnd: () => {
                setOverId(null);
                onDragEnd();
              },
              onDragOver: (e: React.DragEvent) => {
                if (!canDropOn(c)) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                setOverId(c.id);
              },
              onDragLeave: (e: React.DragEvent) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) setOverId(null);
              },
              onDrop: (e: React.DragEvent) => {
                e.preventDefault();
                setOverId(null);
                onDrop(c);
              },
            }
          : {};
        return (
          <CategoryRow
            key={c.id}
            category={c}
            entries={expenses.filter((e) => e.categoryId === c.id).length}
            selected={wide && c.id === selectedId}
            note={
              dropTarget
                ? dragged?.type === 'expense'
                  ? 'Drop to move here'
                  : 'Drop to merge'
                : undefined
            }
            className={`${dropTarget ? 'outline-ink outline-2 -outline-offset-2 outline-dashed' : ''} ${
              dragged?.type === 'category' && dragged.category.id === c.id ? 'opacity-40' : ''
            }`}
            {...dragProps}
          />
        );
      })}
    </Section>
  );
}
