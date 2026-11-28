export const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'NetBanking'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

interface Paid {
  isEmi: boolean;
  paymentMethod?: string;
  emiDetails?: { installmentIndex: number; totalTenure: number } | null;
}

/** EMI instalments are always paid by card, whatever method was stored. */
export function paidWith(e: Paid): string {
  return e.isEmi ? 'Card' : e.paymentMethod || 'UPI';
}

/** "EMI 2/6" for an instalment, "EMI" if the plan details are missing, otherwise null. */
export function emiTag(e: Paid): string | null {
  if (!e.isEmi) return null;
  return e.emiDetails ? `EMI ${e.emiDetails.installmentIndex}/${e.emiDetails.totalTenure}` : 'EMI';
}
