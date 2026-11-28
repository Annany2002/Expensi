'use client';

import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useStore, formatINR } from '@/context/StoreContext';
import Section from '@/components/ui/Section';
import Chip from '@/components/ui/Chip';
import { Dot } from '@/components/categories/ColorSwatches';

interface DailyPoint {
  day: string;
  dailySpend: number;
  cumulativeSpend: number;
  items: string[];
}

interface SharePoint {
  name: string;
  value: number;
  color: string;
  percentage: string;
  count?: number;
}

const MODE_COLORS: Record<string, string> = {
  UPI: 'var(--ink)',
  Card: 'var(--accent)',
  Cash: 'var(--muted)',
  NetBanking: 'var(--rule)',
};

const axisTick = { fill: 'var(--muted)', fontSize: 11 };
const tooltipClass = 'border border-ink bg-paper p-3 text-xs text-ink';

function DailyTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: DailyPoint }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className={tooltipClass}>
      <p className="font-semibold">Day {d.day}</p>
      <p className="mt-1 tabular-nums">Spent {formatINR(d.dailySpend)}</p>
      <p className="text-muted tabular-nums">Month so far {formatINR(d.cumulativeSpend)}</p>
      {d.items.length > 0 && (
        <p className="border-rule text-muted mt-1 max-w-56 border-t pt-1">
          {d.items.slice(0, 3).join(', ')}
          {d.items.length > 3 ? ` +${d.items.length - 3} more` : ''}
        </p>
      )}
    </div>
  );
}

function ShareTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: SharePoint }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className={tooltipClass}>
      <p className="flex items-center gap-2 font-semibold">
        <Dot color={d.color} />
        {d.name}
      </p>
      <p className="mt-1 tabular-nums">
        {formatINR(d.value)} <span className="text-muted">({d.percentage}%)</span>
      </p>
      {d.count !== undefined && (
        <p className="text-muted">
          {d.count} entr{d.count === 1 ? 'y' : 'ies'}
        </p>
      )}
    </div>
  );
}

function ShareChart({ data }: { data: SharePoint[] }) {
  return (
    <div className="grid items-center gap-6 md:grid-cols-[1fr_18rem]">
      <div className="h-56">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              innerRadius="58%"
              outerRadius="90%"
              paddingAngle={1}
              stroke="var(--paper)"
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={<ShareTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul>
        {data.map((d) => (
          <li key={d.name} className="row text-sm">
            <span className="flex items-center gap-2">
              <Dot color={d.color} />
              {d.name}
            </span>
            <span className="tabular-nums">
              {formatINR(d.value)} <span className="text-muted">{d.percentage}%</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function MonthCharts() {
  const { expenses, categories, monthlyBudget, selectedMonth } = useStore();
  const [tab, setTab] = useState<'daily' | 'category' | 'modes'>('daily');
  const total = expenses.reduce((s, e) => s + e.amount, 0);

  const daily = useMemo<DailyPoint[]>(() => {
    const [y, m] = selectedMonth.split('-').map(Number);
    const days = new Date(y, m, 0).getDate();
    const byDay = Array.from({ length: days }, () => ({ spend: 0, items: [] as string[] }));
    expenses.forEach((e) => {
      // Read the day from the string; new Date('YYYY-MM-DD') is UTC and can shift a day.
      const slot = byDay[Number(e.date.slice(8, 10)) - 1];
      if (slot) {
        slot.spend += e.amount;
        slot.items.push(`${e.description} (${formatINR(e.amount)})`);
      }
    });
    let running = 0;
    return byDay.map((d, i) => {
      running += d.spend;
      return { day: String(i + 1), dailySpend: d.spend, cumulativeSpend: running, items: d.items };
    });
  }, [expenses, selectedMonth]);

  const byCategory = useMemo<SharePoint[]>(() => {
    const map = new Map<string, { name: string; value: number; color: string }>();
    expenses.forEach((e) => {
      const cat = categories.find((c) => c.id === e.categoryId);
      const entry = map.get(e.categoryId) ?? {
        name: cat?.name ?? 'Uncategorised',
        value: 0,
        color: cat?.color ?? '#9ca3af',
      };
      entry.value += e.amount;
      map.set(e.categoryId, entry);
    });
    return Array.from(map.values())
      .filter((c) => c.value > 0)
      .sort((a, b) => b.value - a.value)
      .map((c) => ({ ...c, percentage: ((c.value / total) * 100).toFixed(1) }));
  }, [expenses, categories, total]);

  const byMode = useMemo<SharePoint[]>(() => {
    const map = new Map<string, { value: number; count: number }>();
    expenses.forEach((e) => {
      const mode = e.isEmi ? 'Card' : e.paymentMethod || 'UPI';
      const entry = map.get(mode) ?? { value: 0, count: 0 };
      entry.value += e.amount;
      entry.count += 1;
      map.set(mode, entry);
    });
    return Array.from(map, ([name, d]) => ({
      name,
      value: d.value,
      count: d.count,
      color: MODE_COLORS[name] ?? 'var(--muted)',
      percentage: ((d.value / total) * 100).toFixed(1),
    }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [expenses, total]);

  const budget = monthlyBudget ?? 0;

  return (
    <Section title="This month in charts">
      <div className="no-scrollbar -mx-5 mt-2 mb-5 flex gap-2 overflow-x-auto px-5">
        <Chip selected={tab === 'daily'} onClick={() => setTab('daily')}>
          Daily
        </Chip>
        <Chip selected={tab === 'category'} onClick={() => setTab('category')}>
          Categories
        </Chip>
        <Chip selected={tab === 'modes'} onClick={() => setTab('modes')}>
          Paid with
        </Chip>
      </div>

      {expenses.length === 0 ? (
        <p className="text-muted py-16 text-center text-sm">
          No entries this month yet. Charts appear once you add some.
        </p>
      ) : tab === 'daily' ? (
        <>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={daily} margin={{ top: 16, right: 8, left: -8, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--rule)" />
                <XAxis
                  dataKey="day"
                  tickLine={false}
                  axisLine={{ stroke: 'var(--ink)' }}
                  tick={axisTick}
                  interval="preserveStartEnd"
                />
                <YAxis
                  width={44}
                  tickLine={false}
                  axisLine={false}
                  tick={axisTick}
                  tickFormatter={(v: number) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                />
                <Tooltip
                  content={<DailyTooltip />}
                  cursor={{ stroke: 'var(--muted)', strokeDasharray: '2 2' }}
                />
                {budget > 0 && (
                  <ReferenceLine
                    y={budget}
                    stroke="var(--accent)"
                    strokeDasharray="4 4"
                    label={{
                      value: `Budget ${formatINR(budget)}`,
                      fill: 'var(--accent)',
                      fontSize: 11,
                      position: 'insideTopRight',
                    }}
                  />
                )}
                <Area
                  type="monotone"
                  dataKey="cumulativeSpend"
                  stroke="var(--ink)"
                  strokeWidth={2}
                  fill="var(--ink)"
                  fillOpacity={0.06}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="dailySpend"
                  fill="var(--muted)"
                  barSize={4}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="label mt-3 flex flex-wrap gap-x-5 gap-y-1">
            <span className="flex items-center gap-2">
              <span className="bg-ink inline-block h-0.5 w-4" /> Month so far
            </span>
            <span className="flex items-center gap-2">
              <span className="bg-muted inline-block h-2.5 w-1" /> Each day
            </span>
            {budget > 0 && (
              <span className="text-accent flex items-center gap-2">
                <span className="border-accent inline-block w-4 border-t border-dashed" /> Budget
              </span>
            )}
          </p>
        </>
      ) : (
        <ShareChart data={tab === 'category' ? byCategory : byMode} />
      )}
    </Section>
  );
}
