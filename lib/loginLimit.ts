export const WINDOW_MS = 15 * 60 * 1000;
export const MAX_FAILURES = { email: 5, ip: 20 } as const;

export interface Attempts {
  count: number;
  windowStart: Date;
}

/** Milliseconds until sign-in is allowed again, or 0 when not blocked. */
export function blockedFor(attempts: Attempts | null, max: number, now: Date): number {
  if (!attempts || attempts.count < max) return 0;
  return Math.max(0, attempts.windowStart.getTime() + WINDOW_MS - now.getTime());
}

export function tooManyMessage(ms: number): string {
  const minutes = Math.max(1, Math.ceil(ms / 60000));
  return `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
}

/** First address in x-forwarded-for, which is the visitor's on Vercel. */
export function clientIp(forwardedFor: string | null): string | null {
  const ip = forwardedFor?.split(',')[0]?.trim();
  return ip || null;
}
