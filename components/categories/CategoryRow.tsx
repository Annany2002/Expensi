import Link from 'next/link';
import type { ComponentProps } from 'react';
import type { Category } from '@/context/StoreContext';
import { formatINR } from '@/context/StoreContext';
import Bar from '@/components/ui/Bar';
import { Dot } from './ColorSwatches';

type Props = Omit<ComponentProps<typeof Link>, 'href'> & {
  category: Category;
  entries?: number;
  selected?: boolean;
  note?: string;
};

export default function CategoryRow({
  category: c,
  entries,
  selected,
  note,
  className = '',
  ...rest
}: Props) {
  const hasLimit = c.limit > 0;
  const over = hasLimit && c.spent > c.limit;

  return (
    <Link
      href={`/categories/${c.id}`}
      aria-current={selected ? 'page' : undefined}
      className={`border-rule hover:bg-track/40 block border-b py-3 ${selected ? 'bg-track/50' : ''} ${className}`}
      {...rest}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2">
          <Dot color={c.color} />
          <span className="truncate">{c.name}</span>
        </span>
        <span className="shrink-0 tabular-nums">
          {formatINR(c.spent)}
          {hasLimit && <span className="text-muted"> / {formatINR(c.limit)}</span>}
        </span>
      </div>
      {entries !== undefined && (
        <p className="text-muted mt-0.5 pl-4 text-xs">
          {entries} entr{entries === 1 ? 'y' : 'ies'}
        </p>
      )}
      {hasLimit && (
        <Bar value={c.spent} max={c.limit} label={`${c.name} limit used`} className="mt-2" />
      )}
      {over && (
        <p className="text-accent mt-1 text-xs font-semibold">
          Over by {formatINR(c.spent - c.limit)}
        </p>
      )}
      {note && <p className="label text-ink mt-1">{note}</p>}
    </Link>
  );
}
