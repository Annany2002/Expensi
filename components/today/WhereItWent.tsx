'use client';

import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import Section from '@/components/ui/Section';
import Button from '@/components/ui/Button';
import Empty from '@/components/ui/Empty';
import CategoryRow from '@/components/categories/CategoryRow';
import { useShell } from '@/components/shell/ShellContext';

export default function WhereItWent() {
  const { categories } = useStore();
  const { openNewCategory } = useShell();
  const sorted = [...categories].sort((a, b) => b.spent - a.spent);

  return (
    <Section
      title="Where it went"
      action={
        <Link href="/categories" className="label hover:text-ink inline-flex min-h-11 items-center">
          All →
        </Link>
      }
    >
      {sorted.length === 0 ? (
        <Empty title="No categories yet">
          <Button className="mt-2" onClick={openNewCategory}>
            New category
          </Button>
        </Empty>
      ) : (
        sorted.map((c) => <CategoryRow key={c.id} category={c} />)
      )}
    </Section>
  );
}
