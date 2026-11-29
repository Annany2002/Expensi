/** Names compare without case or surrounding spaces, so "Food" and " food" are the same category. */
export function nameKey(name: string): string {
  return name.trim().toLowerCase();
}

/** A category shows from its first month until its last one, and in any month it has entries. */
export function visibleIn(
  month: string,
  startMonth: string,
  spent: number,
  endMonth?: string,
): boolean {
  return (startMonth <= month && (!endMonth || month <= endMonth)) || spent > 0;
}

export interface StoredCategory {
  id: string;
  name: string;
  month: string;
  limit: number;
  color: string;
  createdAt: Date;
}

export interface MergePlan {
  keep: string;
  drop: string[];
  set: { name: string; limit: number; color: string; startMonth: string };
}

/**
 * Groups one user's per-month copies by name. The oldest copy is kept so its id stays valid;
 * it takes the newest month's name, limit and colour, and the earliest month as its start.
 */
export function planMerge(categories: StoredCategory[]): MergePlan[] {
  const groups = new Map<string, StoredCategory[]>();
  for (const c of categories) {
    const list = groups.get(nameKey(c.name)) ?? [];
    list.push(c);
    groups.set(nameKey(c.name), list);
  }
  return [...groups.values()].map((list) => {
    const byAge = [...list].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    const byMonth = [...list].sort((a, b) => a.month.localeCompare(b.month));
    const newest = byMonth[byMonth.length - 1];
    return {
      keep: byAge[0].id,
      drop: byAge.slice(1).map((c) => c.id),
      set: {
        name: newest.name.trim(),
        limit: newest.limit,
        color: newest.color,
        startMonth: byMonth[0].month,
      },
    };
  });
}
