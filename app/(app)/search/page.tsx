'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore, type Expense } from '@/context/StoreContext';
import { shortDate } from '@/lib/month';
import Chip from '@/components/ui/Chip';
import Empty from '@/components/ui/Empty';
import { ScreenSkeleton } from '@/components/ui/Skeleton';
import { Dot } from '@/components/categories/ColorSwatches';
import { PAYMENT_METHODS } from '@/components/categories/constants';

// Rendering is capped; add paging if histories grow past a few thousand entries.
const MAX_ROWS = 200;
const RECENT_ROWS = 20;

export default function SearchPage() {
  const { initialLoading, allExpenses, allCategories, setSelectedMonth, formatINR } = useStore();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [categoryName, setCategoryName] = useState<string | null>(null);
  const [method, setMethod] = useState<string | null>(null);
  const [onlyEmi, setOnlyEmi] = useState(false);

  const categoryById = useMemo(() => new Map(allCategories.map((c) => [c.id, c])), [allCategories]);

  // Categories are stored per month, so the same name repeats; filter by name instead.
  const categoryNames = useMemo(() => {
    const seen = new Map<string, string>();
    allCategories.forEach((c) => {
      if (!seen.has(c.name)) seen.set(c.name, c.color);
    });
    return Array.from(seen, ([name, color]) => ({ name, color })).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
  }, [allCategories]);

  const filtering = query.trim() !== '' || categoryName !== null || method !== null || onlyEmi;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allExpenses
      .filter((exp) => {
        if (onlyEmi && !exp.isEmi) return false;
        const cat = categoryById.get(exp.categoryId);
        if (categoryName !== null && cat?.name !== categoryName) return false;
        if (method !== null) {
          const mode = exp.isEmi ? 'Card' : exp.paymentMethod || 'UPI';
          if (mode !== method) return false;
        }
        if (!q) return true;
        return (
          exp.description.toLowerCase().includes(q) ||
          (cat?.name.toLowerCase().includes(q) ?? false) ||
          String(exp.amount).includes(q) ||
          exp.date.includes(q) ||
          (exp.paymentMethod?.toLowerCase() || 'upi').includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [allExpenses, categoryById, query, categoryName, method, onlyEmi]);

  const shown = results.slice(0, filtering ? MAX_ROWS : RECENT_ROWS);

  const open = (exp: Expense) => {
    setSelectedMonth(exp.month);
    router.push(`/categories/${exp.categoryId}`);
  };

  if (initialLoading) return <ScreenSkeleton />;

  return (
    <div>
      <input
        type="search"
        autoFocus
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search entries"
        aria-label="Search entries, categories, amounts"
        className="figure border-ink text-ink placeholder:text-muted w-full border-b-2 bg-transparent pb-2 text-4xl focus:outline-none"
      />

      <div className="mt-4 space-y-2">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          <Chip selected={categoryName === null} onClick={() => setCategoryName(null)}>
            All categories
          </Chip>
          {categoryNames.map(({ name, color }) => (
            <Chip
              key={name}
              selected={categoryName === name}
              onClick={() => setCategoryName(categoryName === name ? null : name)}
            >
              <Dot color={color} />
              {name}
            </Chip>
          ))}
        </div>
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5">
          <Chip selected={method === null} onClick={() => setMethod(null)}>
            Any method
          </Chip>
          {PAYMENT_METHODS.map((m) => (
            <Chip
              key={m}
              selected={method === m}
              onClick={() => setMethod(method === m ? null : m)}
            >
              {m}
            </Chip>
          ))}
          <Chip selected={onlyEmi} onClick={() => setOnlyEmi((v) => !v)}>
            EMI only
          </Chip>
        </div>
      </div>

      <p className="label border-ink mt-6 border-b-2 pb-2" aria-live="polite">
        {filtering ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Recent'}
      </p>

      {shown.length === 0 ? (
        <Empty title={filtering ? 'No matches' : 'No entries yet'} />
      ) : (
        <ul>
          {shown.map((exp) => {
            const cat = categoryById.get(exp.categoryId);
            return (
              <li key={exp.id}>
                <button
                  type="button"
                  onClick={() => open(exp)}
                  className="row hover:bg-track/40 w-full text-left"
                >
                  <span className="min-w-0">
                    <span className="block truncate">{exp.description}</span>
                    <span className="text-muted block text-xs">
                      {shortDate(exp.date)} {exp.date.slice(0, 4)} · {cat?.name ?? 'Uncategorised'}{' '}
                      · {exp.isEmi ? 'EMI' : exp.paymentMethod || 'UPI'}
                    </span>
                  </span>
                  <span className="shrink-0 tabular-nums">{formatINR(exp.amount)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {filtering && results.length > MAX_ROWS && (
        <p className="text-muted py-4 text-center text-sm">
          Showing the latest {MAX_ROWS}. Narrow the search to see more.
        </p>
      )}
    </div>
  );
}
