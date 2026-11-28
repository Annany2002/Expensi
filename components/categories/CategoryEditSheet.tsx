'use client';

import { useState, type FormEvent } from 'react';
import { useStore, type Category } from '@/context/StoreContext';
import { useToast } from '@/context/ToastContext';
import Sheet from '@/components/ui/Sheet';
import Button from '@/components/ui/Button';
import { Label, inputClass, noArrows } from '@/components/ui/Field';
import ColorSwatches from './ColorSwatches';

function EditForm({ category, onClose }: { category: Category; onClose: () => void }) {
  const { editCategory } = useStore();
  const { toast } = useToast();
  const [name, setName] = useState(category.name);
  const [limit, setLimit] = useState(category.limit > 0 ? String(category.limit) : '');
  const [color, setColor] = useState(category.color);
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
      await editCategory(category.id, {
        name: trimmed,
        limit: isNaN(parsed) ? 0 : Math.max(0, parsed),
        color,
      });
      toast.success('Category updated');
      onClose();
    } catch (err) {
      toast.error('Could not update the category', err instanceof Error ? err.message : undefined);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <Label htmlFor="edit-cat-name">Name</Label>
        <input
          id="edit-cat-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputClass}
        />
      </div>
      <div>
        <Label htmlFor="edit-cat-limit">Monthly limit</Label>
        <input
          id="edit-cat-limit"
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
        {saving ? 'Saving…' : 'Save changes'}
      </Button>
    </form>
  );
}

export default function CategoryEditSheet({
  category,
  open,
  onClose,
}: {
  category: Category;
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onClose={onClose} title="Edit category">
      <EditForm category={category} onClose={onClose} />
    </Sheet>
  );
}
