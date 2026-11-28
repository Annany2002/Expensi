import type { ReactNode } from 'react';

export default function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="py-10 text-center">
      <p className="font-serif text-2xl">{title}</p>
      {children && <div className="text-muted mt-3 text-sm">{children}</div>}
    </div>
  );
}
