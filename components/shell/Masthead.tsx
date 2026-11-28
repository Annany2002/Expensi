'use client';

import Link from 'next/link';
import { ChevronLeft, ChevronRight, Settings2 } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { monthShort, monthTitle } from '@/lib/month';
import { useShell } from './ShellContext';

const iconButton = 'grid size-11 place-items-center text-ink hover:text-accent';

export default function Masthead() {
  const { selectedMonth, goToPreviousMonth, goToNextMonth } = useStore();
  const { openMonthPicker, openSettings } = useShell();

  return (
    <header className="border-ink flex items-end justify-between gap-2 border-b-4 border-double pt-5 pb-1">
      <Link href="/" className="font-serif text-[32px] leading-none">
        Expensi
      </Link>
      <div className="-mr-3 flex items-center">
        <button
          type="button"
          onClick={goToPreviousMonth}
          aria-label="Previous month"
          className={iconButton}
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          onClick={openMonthPicker}
          aria-label={`${monthTitle(selectedMonth)}, choose month`}
          className="hover:text-accent min-h-11 px-1 text-xs font-semibold tracking-[0.1em] uppercase"
        >
          <span className="sm:hidden">{monthShort(selectedMonth)}</span>
          <span className="hidden sm:inline">{monthTitle(selectedMonth)}</span>
        </button>
        <button
          type="button"
          onClick={goToNextMonth}
          aria-label="Next month"
          className={iconButton}
        >
          <ChevronRight size={16} />
        </button>
        <button type="button" onClick={openSettings} aria-label="Settings" className={iconButton}>
          <Settings2 size={18} />
        </button>
      </div>
    </header>
  );
}
