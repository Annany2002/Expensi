'use client';

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { formatINR } from '@/context/StoreContext';
import { Dot } from '@/components/categories/ColorSwatches';

export interface SharePoint {
  name: string;
  value: number;
  color: string;
  percentage: string;
  count?: number;
}

export const MODE_COLORS: Record<string, string> = {
  UPI: 'var(--ink)',
  Card: 'var(--accent)',
  Cash: 'var(--muted)',
  NetBanking: 'var(--rule)',
};

export const axisTick = { fill: 'var(--muted)', fontSize: 11 };
export const tooltipClass = 'border border-ink bg-paper p-3 text-xs text-ink';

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

export default function ShareChart({ data }: { data: SharePoint[] }) {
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
