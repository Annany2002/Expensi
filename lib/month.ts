const pad = (n: number) => String(n).padStart(2, '0');

function monthDate(month: string): Date {
  const [y, m] = month.split('-').map(Number);
  return new Date(y, m - 1, 1);
}

export function currentMonth(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}`;
}

export function monthTitle(month: string): string {
  return monthDate(month).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function monthShort(month: string): string {
  return monthDate(month).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
}

export function shortDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function localISODate(d = new Date()): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function defaultExpenseDate(month: string, now = new Date()): string {
  const today = localISODate(now);
  return today.startsWith(month) ? today : `${month}-01`;
}

export function shiftMonth(month: string, delta: number): string {
  const d = monthDate(month);
  d.setMonth(d.getMonth() + delta);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
}
