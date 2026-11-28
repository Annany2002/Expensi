'use client';

import { useState, type FormEvent } from 'react';
import { useStore } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import { monthTitle } from '@/lib/month';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import { Label, inputClass, noArrows } from '@/components/ui/Field';
import ColorSwatches from '@/components/categories/ColorSwatches';
import { PRESET_COLORS } from '@/components/categories/constants';

function NewCategoryForm({ onClose }: { onClose: () => void }) {
  const { addCategory, selectedMonth } = useStore();
  const { toast } = useToast();
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[6].hex);
  const [saving, setSaving] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.warning('Enter a category name');
      return;
    }
    const parsed = limit.trim() === '' ? 0 : parseFloat(limit);
    setSaving(true);
    try {
      await addCategory({ name: trimmed, limit: isNaN(parsed) ? 0 : parsed, color });
      toast.success('Category created', `${trimmed} shows from ${monthTitle(selectedMonth)} on`);
      onClose();
    } catch (err) {
      toast.error('Could not create the category', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <Label htmlFor="new-cat-name">Name</Label>
        <input
          id="new-cat-name"
          data-autofocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Groceries"
          className={inputClass}
        />
      </div>
      <div>
        <Label htmlFor="new-cat-limit">Monthly limit</Label>
        <input
          id="new-cat-limit"
          type="number"
          inputMode="decimal"
          min="0"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
          placeholder="No limit"
          className={`${inputClass} ${noArrows} tabular-nums`}
        />
      </div>
      <div>
        <Label>Colour</Label>
        <ColorSwatches value={color} onChange={setColor} />
      </div>
      <Button type="submit" className="w-full" disabled={saving}>
        {saving ? 'Creating…' : 'Create category'}
      </Button>
    </form>
  );
}

export default function NewCategorySheet({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="New category">
      <NewCategoryForm onClose={onClose} />
    </Sheet>
  );
}
