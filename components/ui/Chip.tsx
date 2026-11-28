import type { ButtonHTMLAttributes } from 'react';

export default function Chip({
  selected,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 border px-3 text-sm ${
        selected ? 'border-ink bg-ink text-paper' : 'border-ink/30 text-ink hover:border-ink'
      } ${className}`}
      {...props}
    />
  );
}
