'use client';

import { createContext, useContext } from 'react';

export interface ShellApi {
  openAddExpense: (categoryId?: string) => void;
  openNewCategory: () => void;
  openMonthPicker: () => void;
  openSettings: () => void;
}

export const ShellContext = createContext<ShellApi | null>(null);

export function useShell(): ShellApi {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error('useShell must be used inside AppShell');
  return ctx;
}
