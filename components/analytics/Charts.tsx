'use client';

import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatINR } from '@/context/StoreContext';
import Section from '@/components/ui/Section';
import Chip from '@/components/ui/Chip';
import ShareChart, { MODE_COLORS, axisTick } from '@/components/charts/ShareChart';
import { MonthTooltip, RolloverTooltip } from '@/components/analytics/Tooltips';
import type { Metrics, RolloverRow } from '@/lib/analytics';

type View = 'months' | 'categories' | 'modes' | 'rollover';

const VIEWS: { id: View; label: string }[] = [
  { id: 'months', label: 'By month' },
  { id: 'categories', label: 'Categories' },
  { id: 'modes', label: 'Paid with' },
  { id: 'rollover', label: 'Rollover' },
];

const rupeesShort = (v: number) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`;

function Key({ items }: { items: { label: string; color: string }[] }) {
  return (
    <p className="label mt-3 flex flex-wrap gap-x-5 gap-y-1">
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-2">
          <span
            className={`inline-block size-2.5 ${i.color === 'transparent' ? 'border-ink border' : ''}`}
            style={{ backgroundColor: i.color }}
          />
          {i.label}
        </span>
      ))}
    </p>
  );
}

function Axes() {
  return (
    <>
      <CartesianGrid vertical={false} stroke="var(--rule)" />
      <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: 'var(--ink)' }} tick={axisTick} />
      <YAxis
        width={44}
        tickLine={false}
        axisLine={false}
        tick={axisTick}
        tickFormatter={rupeesShort}
      />
    </>
  );
}

function RolloverTable({ rows }: { rows: RolloverRow[] }) {
  const cell = 'py-2 pl-4 text-right tabular-nums whitespace-nowrap';
  return (
    <div className="no-scrollbar mt-6 overflow-x-auto">
      <table className="w-full min-w-[40rem] text-sm">
        <thead>
          <tr className="border-ink label border-b-2">
            <th className="py-2 text-left font-normal">Month</th>
            <th className={`${cell} font-normal`}>Budget</th>
            <th className={`${cell} font-normal`}>Carried in</th>
            <th className={`${cell} font-normal`}>To spend</th>
            <th className={`${cell} font-normal`}>Spent</th>
            <th className={`${cell} font-normal`}>Carried out</th>
            <th className={`${cell} font-normal`}>Saved</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.month} className="border-rule border-b">
              <td className="py-2 whitespace-nowrap">{r.label}</td>
              <td className={cell}>{r.baseBudget !== null ? formatINR(r.baseBudget) : '—'}</td>
              <td className={cell}>{r.rolloverIn > 0 ? `+${formatINR(r.rolloverIn)}` : '—'}</td>
              <td className={cell}>
                {r.effectiveBudget !== null ? formatINR(r.effectiveBudget) : '—'}
              </td>
              <td className={cell}>{formatINR(r.spent)}</td>
              <td className={cell}>{r.surplus > 0 ? `+${formatINR(r.surplus)}` : '₹0'}</td>
              <td
                className={`${cell} ${r.netSavings !== null && r.netSavings < 0 ? 'text-accent font-semibold' : ''}`}
              >
                {r.netSavings === null
                  ? '—'
                  : r.netSavings < 0
                    ? `${formatINR(-r.netSavings)} short`
                    : formatINR(r.netSavings)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Charts({
  metrics,
  timeline,
  rollover,
}: {
  metrics: Metrics;
  timeline: RolloverRow[];
  rollover: boolean;
}) {
  const [view, setView] = useState<View>('months');

  return (
    <Section title="Over time">
      <div className="no-scrollbar -mx-5 mt-2 mb-5 flex gap-2 overflow-x-auto px-5">
        {VIEWS.map((v) => (
          <Chip key={v.id} selected={view === v.id} onClick={() => setView(v.id)}>
            {v.label}
          </Chip>
        ))}
      </div>

      {view === 'months' && (
        <>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={metrics.monthlyChartData}
                margin={{ top: 16, right: 8, left: -8, bottom: 0 }}
                maxBarSize={48}
              >
                <Axes />
                <Tooltip
                  content={<MonthTooltip />}
                  cursor={{ fill: 'var(--track)', fillOpacity: 0.5 }}
                />
                <Bar dataKey="regular" stackId="m" fill="var(--ink)" isAnimationActive={false} />
                <Bar dataKey="emi" stackId="m" fill="var(--muted)" isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <Key
            items={[
              { label: 'Everyday', color: 'var(--ink)' },
              { label: 'EMIs', color: 'var(--muted)' },
            ]}
          />
        </>
      )}

      {view === 'categories' && <ShareChart data={metrics.categoryBreakdown} />}

      {view === 'modes' && (
        <ShareChart
          data={metrics.paymentModes.map((m) => ({
            ...m,
            color: MODE_COLORS[m.name] ?? 'var(--muted)',
          }))}
        />
      )}

      {view === 'rollover' &&
        (timeline.length === 0 ? (
          <p className="text-muted py-16 text-center text-sm">
            Set a budget to see what carries over.
          </p>
        ) : (
          <>
            {!rollover && (
              <p className="text-muted mb-4 text-sm">
                Rollover is paused, so nothing carries into the next month.
              </p>
            )}
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={timeline}
                  margin={{ top: 16, right: 8, left: -8, bottom: 0 }}
                  maxBarSize={28}
                >
                  <Axes />
                  <Tooltip
                    content={<RolloverTooltip />}
                    cursor={{ fill: 'var(--track)', fillOpacity: 0.5 }}
                  />
                  <Bar
                    dataKey="effectiveBudget"
                    fill="transparent"
                    stroke="var(--ink)"
                    strokeWidth={1}
                    isAnimationActive={false}
                  />
                  <Bar dataKey="spent" fill="var(--ink)" isAnimationActive={false} />
                  <Bar dataKey="surplus" fill="var(--muted)" isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <Key
              items={[
                { label: 'Budget to spend', color: 'transparent' },
                { label: 'Spent', color: 'var(--ink)' },
                { label: 'Carried forward', color: 'var(--muted)' },
              ]}
            />
            <RolloverTable rows={timeline} />
          </>
        ))}
    </Section>
  );
}
