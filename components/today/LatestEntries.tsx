'use client';

import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { shortDate } from '@/lib/month';
import Section from '@/components/ui/Section';

export default function LatestEntries() {
  const { expenses, categories, formatINR } = useStore();
  const latest = [...expenses].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  if (latest.length === 0) return null;

  return (
    <Section title="Latest">
      <ul>
        {latest.map((e) => (
          <li key={e.id}>
            <Link href={`/categories/${e.categoryId}`} className="row hover:bg-track/40">
              <span className="min-w-0">
                <span className="block truncate">{e.description}</span>
                <span className="text-muted block text-xs">
                  {shortDate(e.date)} · {categories.find((c) => c.id === e.categoryId)?.name}
                </span>
              </span>
              <span className="shrink-0 tabular-nums">{formatINR(e.amount)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
