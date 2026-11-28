export const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'NetBanking'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PRESET_COLORS = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#10b981',
  '#06b6d4',
  '#3b82f6',
  '#6366f1',
  '#8b5cf6',
  '#d946ef',
  '#ec4899',
  '#64748b',
];

// The two lists differ on purpose: they match what the add form and the convert prompt offered before.
export const EMI_TENURES = [3, 6, 9, 12, 24];
export const CONVERT_TENURES = [3, 6, 9, 12];
