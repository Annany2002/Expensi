'use client';

import { useRouter } from 'next/navigation';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { exportToCSV, exportToJSON } from '@/lib/export';
import { monthTitle } from '@/lib/month';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';

function Settings({ onClose }: { onClose: () => void }) {
  const {
    user,
    theme,
    toggleTheme,
    signOut,
    selectedMonth,
    expenses,
    categories,
    allExpenses,
    allCategories,
    monthlyBudget,
  } = useStore();
  const { toast } = useToast();
  const router = useRouter();

  const exports = [
    {
      label: 'This month (CSV)',
      run: () => {
        exportToCSV(expenses, categories, `expensi_${selectedMonth}.csv`);
        toast.success(
          'CSV downloaded',
          `${expenses.length} entries for ${monthTitle(selectedMonth)}`,
        );
      },
    },
    {
      label: 'All months (CSV)',
      run: () => {
        exportToCSV(allExpenses, allCategories, 'expensi_all_months.csv');
        toast.success('CSV downloaded', `${allExpenses.length} entries`);
      },
    },
    {
      label: 'Full backup (JSON)',
      run: () => {
        exportToJSON(
          { monthlyBudget, categories: allCategories, expenses: allExpenses },
          'expensi_backup.json',
        );
        toast.success('Backup downloaded', `${allExpenses.length} entries`);
      },
    },
  ];

  const handleSignOut = async () => {
    onClose();
    await signOut();
    toast.info('Signed out');
    router.replace('/auth');
  };

  return (
    <div className="space-y-6">
      {user && (
        <div>
          <p className="font-serif text-2xl leading-tight">{user.name || user.email}</p>
          {user.name && <p className="text-muted text-sm">{user.email}</p>}
        </div>
      )}

      <div>
        <p className="label">Appearance</p>
        <div className="row">
          <span>Dark mode</span>
          <Chip selected={theme === 'dark'} onClick={toggleTheme}>
            {theme === 'dark' ? 'On' : 'Off'}
          </Chip>
        </div>
      </div>

      <div>
        <p className="label">Export</p>
        {exports.map(({ label, run }) => (
          <button key={label} type="button" onClick={run} className="row w-full text-left">
            <span>{label}</span>
            <span aria-hidden="true" className="text-muted">
              ↓
            </span>
          </button>
        ))}
      </div>

      <Button variant="outline" className="w-full" onClick={handleSignOut}>
        Sign out
      </Button>
    </div>
  );
}

export default function SettingsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="Settings">
      <Settings onClose={onClose} />
    </Sheet>
  );
}
