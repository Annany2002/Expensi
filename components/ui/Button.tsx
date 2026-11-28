import type { ButtonHTMLAttributes } from 'react';

type Variant = 'solid' | 'outline' | 'text' | 'danger';

const variants: Record<Variant, string> = {
  solid: 'bg-ink text-paper hover:opacity-90',
  outline: 'border border-ink text-ink hover:bg-ink hover:text-paper',
  text: 'text-ink underline-offset-4 hover:underline',
  danger: 'border border-accent text-accent hover:bg-accent hover:text-paper',
};

export default function Button({
  variant = 'solid',
  type = 'button',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 px-4 text-xs font-semibold tracking-[0.08em] uppercase transition-opacity disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
