import type { ReactNode } from 'react';

export default function Section({
  title,
  action,
  children,
  className = '',
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`border-ink border-t-2 pt-2 ${className}`}>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
