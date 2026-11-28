import type { InputHTMLAttributes, ReactNode } from 'react';

export function Label({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="label mb-1 block">
      {children}
    </label>
  );
}

export const inputClass =
  'w-full min-h-11 border-0 border-b border-rule bg-transparent py-2 text-base text-ink placeholder:text-muted focus:border-ink focus:outline-none';

/** Amounts are typed, not stepped: hides the browser's number arrows. */
export const noArrows =
  '[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none';

export function AmountInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="border-ink flex items-baseline gap-1 border-b-2">
      <span className="text-muted font-serif text-4xl" aria-hidden="true">
        ₹
      </span>
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        className={`figure text-ink placeholder:text-muted/40 w-full bg-transparent text-5xl focus:outline-none ${noArrows} ${className}`}
        {...props}
      />
    </div>
  );
}
