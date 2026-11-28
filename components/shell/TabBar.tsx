'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const TABS = [
  { href: '/', label: 'Today' },
  { href: '/categories', label: 'Categories' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/search', label: 'Search' },
];

export default function TabBar() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Main"
      className="border-ink bg-paper fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t-2 pb-[env(safe-area-inset-bottom)] lg:sticky lg:top-0 lg:h-dvh lg:grid-cols-1 lg:content-start lg:border-t-0 lg:border-r-2 lg:pt-24 lg:pb-0"
    >
      {TABS.map(({ href, label }) => {
        const active =
          href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`grid min-h-14 place-items-center text-[11px] tracking-[0.08em] uppercase lg:min-h-11 lg:place-items-start lg:content-center lg:px-6 ${
              active
                ? 'lg:text-accent font-semibold underline underline-offset-4 lg:no-underline'
                : 'text-ink hover:underline hover:underline-offset-4'
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
