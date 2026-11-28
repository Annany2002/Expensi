export default function Bar({
  value,
  max,
  label,
  className = '',
}: {
  value: number;
  max: number;
  label: string;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const over = max > 0 && value > max;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={`bg-track h-1.5 ${className}`}
    >
      <div className={`h-full ${over ? 'bg-accent' : 'bg-ink'}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
