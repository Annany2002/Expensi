'use client';

import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import Section from '@/components/ui/Section';
import Bar from '@/components/ui/Bar';

export default function AllTimeBlock({ spent }: { spent: number }) {
  const { stats, fixedCommitments, discretionarySpend, formatINR } = useStore();
  const link = (
    <Link href="/analytics" className="label hover:text-ink inline-flex min-h-11 items-center">
      Analytics →
    </Link>
  );

  let detail: { left: string; right: string; value: number; max: number; label: string };
  if (fixedCommitments > 0) {
    detail = {
      left: `Bills & EMIs ${formatINR(fixedCommitments)}`,
      right: `Everything else ${formatINR(discretionarySpend)}`,
      value: fixedCommitments,
      max: spent,
      label: 'Share of this month on bills and EMIs',
    };
  } else if (stats.monthEmiTotal > 0) {
    detail = {
      left: `Active EMIs ${formatINR(stats.monthEmiTotal)}`,
      right: `${stats.monthEmiCount} instalment${stats.monthEmiCount === 1 ? '' : 's'}`,
      value: stats.monthEmiTotal,
      max: spent,
      label: 'Share of this month on EMIs',
    };
  } else {
    detail = {
      left: `Average entry ${
        stats.allTimeCount > 0
          ? formatINR(Math.round(stats.allTimeTotalSpent / stats.allTimeCount))
          : '₹0'
      }`,
      right:
        stats.allTimeTotalSpent > 0
          ? `This month ${Math.round((spent / stats.allTimeTotalSpent) * 100)}% of all`
          : '',
      value: spent,
      max: stats.allTimeTotalSpent,
      label: 'This month as a share of all spending',
    };
  }

  return (
    <Section title="All time" action={link}>
      <p className="figure py-2 text-4xl tabular-nums">{formatINR(stats.allTimeTotalSpent)}</p>
      <p className="text-muted text-sm">
        {stats.allTimeCount} entr{stats.allTimeCount === 1 ? 'y' : 'ies'} recorded
      </p>
      <div className="mt-4 flex flex-wrap justify-between gap-x-4 text-sm tabular-nums">
        <span>{detail.left}</span>
        <span className="text-muted">{detail.right}</span>
      </div>
      <Bar value={detail.value} max={detail.max} label={detail.label} className="mt-2" />
    </Section>
  );
}
