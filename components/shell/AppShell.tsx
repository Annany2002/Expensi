'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import LandingPage from '@/components/LandingPage';
import { ScreenSkeleton } from '@/components/ui/Skeleton';
import { ShellContext, type ShellApi } from './ShellContext';
import Masthead from './Masthead';
import TabBar from './TabBar';
import AddExpenseSheet from '@/components/sheets/AddExpenseSheet';
import NewCategorySheet from '@/components/sheets/NewCategorySheet';
import MonthPickerSheet from '@/components/sheets/MonthPickerSheet';
import SettingsSheet from '@/components/sheets/SettingsSheet';

type OpenSheet =
  | { kind: 'add'; categoryId?: string }
  | { kind: 'newCategory' }
  | { kind: 'month' }
  | { kind: 'settings' }
  | null;

export default function AppShell({ children }: { children: ReactNode }) {
  const { user, authLoading } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [sheet, setSheet] = useState<OpenSheet>(null);

  const api = useMemo<ShellApi>(
    () => ({
      openAddExpense: (categoryId) => setSheet({ kind: 'add', categoryId }),
      openNewCategory: () => setSheet({ kind: 'newCategory' }),
      openMonthPicker: () => setSheet({ kind: 'month' }),
      openSettings: () => setSheet({ kind: 'settings' }),
    }),
    [],
  );

  useEffect(() => {
    if (!authLoading && !user && pathname !== '/') router.replace('/auth');
  }, [authLoading, user, pathname, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        router.push('/search');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [router]);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-5xl px-5">
        <ScreenSkeleton />
      </div>
    );
  }
  if (!user) return pathname === '/' ? <LandingPage /> : null;

  const close = () => setSheet(null);

  return (
    <ShellContext.Provider value={api}>
      <div className="min-h-dvh lg:grid lg:grid-cols-[12rem_1fr]">
        <TabBar />
        <div className="mx-auto w-full max-w-5xl px-5 pb-36 lg:px-10 lg:pb-16">
          <Masthead />
          <main className="pt-8">{children}</main>
        </div>
      </div>

      <button
        type="button"
        onClick={() => api.openAddExpense()}
        aria-label="Add expense"
        className="bg-ink text-paper fixed right-5 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 grid size-14 place-items-center rounded-full transition-transform active:scale-95 lg:right-10 lg:bottom-10"
      >
        <Plus size={26} strokeWidth={1.5} />
      </button>

      <AddExpenseSheet
        open={sheet?.kind === 'add'}
        initialCategoryId={sheet?.kind === 'add' ? sheet.categoryId : undefined}
        onClose={close}
        onNeedCategory={api.openNewCategory}
      />
      <NewCategorySheet open={sheet?.kind === 'newCategory'} onClose={close} />
      <MonthPickerSheet open={sheet?.kind === 'month'} onClose={close} />
      <SettingsSheet open={sheet?.kind === 'settings'} onClose={close} />
    </ShellContext.Provider>
  );
}
