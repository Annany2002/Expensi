import { formatINR } from '@/context/StoreContext';
import { tooltipClass } from '@/components/charts/ShareChart';
import type { MonthTotal, RolloverRow } from '@/lib/analytics';

function Line({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <p className={`flex justify-between gap-6 tabular-nums ${strong ? 'font-semibold' : ''}`}>
      <span className={strong ? '' : 'text-muted'}>{label}</span>
      <span>{value}</span>
    </p>
  );
}

export function MonthTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: MonthTotal }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className={tooltipClass}>
      <p className="mb-1 font-semibold">{d.label}</p>
      <Line label="Total" value={formatINR(d.total)} strong />
      <Line label="Everyday" value={formatINR(d.regular)} />
      {d.emi > 0 && <Line label="EMIs" value={formatINR(d.emi)} />}
      <p className="border-rule text-muted mt-1 border-t pt-1">
        {d.count} entr{d.count === 1 ? 'y' : 'ies'}
      </p>
    </div>
  );
}

export function RolloverTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: RolloverRow }[];
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className={tooltipClass}>
      <p className="mb-1 font-semibold">{d.label}</p>
      <Line
        label="Budget"
        value={d.effectiveBudget !== null ? formatINR(d.effectiveBudget) : '—'}
      />
      <Line label="Spent" value={formatINR(d.spent)} strong />
      <Line label="Carried forward" value={d.surplus > 0 ? `+${formatINR(d.surplus)}` : '₹0'} />
      {d.netSavings !== null && (
        <div className="border-rule mt-1 border-t pt-1">
          <Line label="Saved" value={formatINR(d.netSavings)} />
        </div>
      )}
    </div>
  );
}
