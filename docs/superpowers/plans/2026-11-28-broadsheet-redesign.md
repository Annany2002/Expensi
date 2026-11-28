# Broadsheet Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Expensi's interface in the approved Broadsheet style with bottom-tab navigation, keeping every feature and leaving the server, database and store untouched.

**Architecture:** A style kit (colour tokens + fonts in `globals.css`/`layout.tsx`, small shared parts in `components/ui/`) is built first. All logged-in pages move into an `app/(app)/` route group whose layout is one persistent `AppShell` (masthead, tab bar, "+" button, shell-level sheets). Each screen is then rebuilt with the kit, calling the same `useStore()` actions the old pop-ups call. Old pop-ups are deleted as their replacements land.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 5, Tailwind CSS 4, Recharts 3, lucide-react, native `<dialog>`, Node 26 built-in test runner (type stripping), Playwright 1.58 (verification only, installed in the scratchpad, never in the project).

**Spec:** `docs/superpowers/specs/2026-11-28-broadsheet-redesign-design.md`

**How screen tasks are written:** Tasks 1–3 give complete code. Screen tasks (4–8) give exact files, store bindings, logic to carry over (with source line references), copy, and layout structure. The implementer writes the markup with the style kit. Markup is design work, so loading `frontend-design` before each screen task is recommended.

## Global Constraints

- No new runtime or dev dependencies in `package.json`. Fonts come from `next/font/google`.
- Do not modify `app/api/**`, `models/**`, `lib/auth.ts`, `lib/mongodb.ts`, `lib/export.ts`, `context/StoreContext.tsx`.
- Colours only through tokens: `paper`, `ink`, `muted`, `rule`, `track`, `accent` (Tailwind: `bg-paper`, `text-ink`, `border-rule`, `bg-accent`, …). No other hex colours in new markup except category colours from data and chart category colours.
- Light values: paper `#F2EDE3`, ink `#141210`, muted `#6B645A`, rule `#CFC6B5`, track `#DDD5C6`, accent `#C2361F`. Dark values: paper `#15130F`, ink `#EDE6D8`, muted `#9A9183`, rule `#34302A`, track `#2A2620`, accent `#E2573F`.
- Fonts: `font-serif` = Instrument Serif (headings, headline amounts); `font-sans` = Instrument Sans (everything else). List amounts use `tabular-nums`.
- No `rounded-*` except the "+" button (`rounded-full`). No `shadow-*`, no `backdrop-blur`, no gradients, no `glass-*` classes in new code.
- 1px `border-rule` between rows; 2px `border-ink` above sections and under the masthead.
- Tap targets ≥ 44px (`min-h-11` / `size-11`). Every icon-only button has `aria-label`.
- Over-limit is shown in `text-accent` **and** words ("Over by ₹1,140").
- Money is always formatted with `formatINR` from the store.
- Copy is sentence case ("Add expense", "Budget saved"), no exclamation marks, no emoji.
- After every task: `npm run check` and `npm run build` pass.
- Commit after each task on branch `feat/broadsheet-redesign`. Never push.

## File map

| File                                                                  | Responsibility                                                           |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `lib/month.ts`                                                        | Pure month/date helpers (titles, local ISO date, default expense date)   |
| `lib/budget.ts`                                                       | Pure runway/pace calculation (moved from `app/page.tsx:285-350`)         |
| `lib/month.test.ts`, `lib/budget.test.ts`                             | Node test-runner checks for the two helpers                              |
| `app/globals.css`                                                     | Tokens, base styles, `label`/`kicker`/`row` utilities, sheet styles      |
| `app/layout.tsx`                                                      | Fonts, theme colour meta                                                 |
| `app/manifest.ts`                                                     | PWA colours                                                              |
| `components/ui/Button.tsx`                                            | Solid / outline / text / danger button                                   |
| `components/ui/Chip.tsx`                                              | Toggle chip (category, payment, tenure, filters)                         |
| `components/ui/Field.tsx`                                             | `Label`, `inputClass`, `AmountInput`                                     |
| `components/ui/Bar.tsx`                                               | Progress bar (ink, accent when over)                                     |
| `components/ui/Section.tsx`                                           | Section with 2px rule and serif heading                                  |
| `components/ui/Sheet.tsx`                                             | Bottom sheet on phone, centred panel on desktop (native `<dialog>`)      |
| `components/ui/Empty.tsx`                                             | Empty state                                                              |
| `components/ui/Skeleton.tsx`                                          | `ScreenSkeleton` loading placeholder                                     |
| `components/ui/useWide.ts`                                            | `true` at ≥1024px (for desktop-only drag)                                |
| `components/shell/ShellContext.tsx`                                   | `useShell()` → open add-expense / new-category / month / settings sheets |
| `components/shell/AppShell.tsx`                                       | Auth gate, layout, ⌘K, hosts shell sheets                                |
| `components/shell/Masthead.tsx`                                       | Wordmark, month switcher, settings button                                |
| `components/shell/TabBar.tsx`                                         | Bottom tabs (phone) / left rail (desktop)                                |
| `components/sheets/AddExpenseSheet.tsx`                               | Add expense or EMI plan                                                  |
| `components/sheets/NewCategorySheet.tsx`                              | Create category                                                          |
| `components/sheets/MonthPickerSheet.tsx`                              | Replaces `MonthPickerModal`                                              |
| `components/sheets/SettingsSheet.tsx`                                 | Export, theme, sign out                                                  |
| `components/sheets/BudgetSheet.tsx`                                   | Set/clear base budget                                                    |
| `components/sheets/SalarySheet.tsx`                                   | Replaces `SalaryModal`                                                   |
| `components/sheets/RolloverSheet.tsx`                                 | Replaces `RolloverBreakdownModal`                                        |
| `components/categories/CategoriesView.tsx`                            | List + detail (phone: one at a time; desktop: side by side)              |
| `components/categories/CategoryList.tsx`                              | Category rows, drop targets on desktop                                   |
| `components/categories/CategoryDetail.tsx`                            | Header, filter, entries, category actions                                |
| `components/categories/EntrySheet.tsx`                                | Entry actions: edit, convert to EMI, move, delete (incl. EMI series)     |
| `components/categories/CategoryEditSheet.tsx`                         | Rename, limit, colour                                                    |
| `components/categories/MergeSheet.tsx`                                | Merge into another category, delete category                             |
| `components/categories/constants.ts`                                  | `PAYMENT_METHODS`, `PRESET_COLORS`, `EMI_TENURES`, `CONVERT_TENURES`     |
| `app/(app)/layout.tsx`                                                | Wraps every logged-in page in `AppShell`                                 |
| `app/(app)/page.tsx`                                                  | Today (moved from `app/page.tsx`, rewritten)                             |
| `app/(app)/categories/page.tsx`, `app/(app)/categories/[id]/page.tsx` | Categories screens                                                       |
| `app/(app)/search/page.tsx`                                           | Search (replaces `GlobalSearchModal`)                                    |
| `app/(app)/analytics/page.tsx`                                        | Analytics (moved, restyled)                                              |
| `components/today/*.tsx`                                              | Today sections                                                           |
| `components/analytics/*.tsx`                                          | Analytics sections and tooltips                                          |

Deleted by the end: `components/CategoryHubModal.tsx`, `MonthPickerModal.tsx`, `GlobalSearchModal.tsx`, `RolloverBreakdownModal.tsx`, `SalaryModal.tsx`, `TransactionHistoryModal.tsx`, `AddCategoryModal.tsx`, `CategoryCard.tsx`, and all `glass-*`, `bg-ambient-mesh`, `btn-*` CSS.

---

### Task 1: Pure helpers with checks

**Files:**

- Create: `lib/month.ts`, `lib/budget.ts`, `lib/month.test.ts`, `lib/budget.test.ts`
- Modify: `package.json` (scripts), `tsconfig.json` (`allowImportingTsExtensions`)

**Interfaces:**

- Produces:
  - `currentMonth(now?: Date): string` → `"YYYY-MM"`
  - `monthTitle(month: string): string` → `"November 2026"`
  - `monthShort(month: string): string` → `"Nov 2026"`
  - `shortDate(date: string): string` → `"28 Nov"` (from `"YYYY-MM-DD"`)
  - `localISODate(d?: Date): string` → local `"YYYY-MM-DD"`
  - `defaultExpenseDate(month: string, now?: Date): string`
  - `computeRunway(budget: number | null, spent: number, month: string, now?: Date): Runway | null`
  - `interface Runway { daysInMonth; dayOfCalc; daysRemaining; dailyAverage; projectedSpend; remainingBudget; safeDailyAllowance; isPaceOver: boolean; projectedOverspend; dailyPaceDiff; exhaustionDays: number | null; exhaustionDayFormatted: string | null; isCurrentMonth: boolean }` (unlisted fields are `number`)

- [ ] **Step 1: Write the failing tests**

`lib/month.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  currentMonth,
  defaultExpenseDate,
  localISODate,
  monthShort,
  monthTitle,
  shortDate,
} from './month.ts';

const nov28 = new Date(2026, 10, 28, 1, 30); // 1:30 am local — UTC would still be 27 Nov in IST

test('month strings', () => {
  assert.equal(currentMonth(nov28), '2026-11');
  assert.equal(monthTitle('2026-11'), 'November 2026');
  assert.equal(monthShort('2026-11'), 'Nov 2026');
  assert.equal(shortDate('2026-11-28'), '28 Nov');
});

test('local date never shifts to UTC', () => {
  assert.equal(localISODate(nov28), '2026-11-28');
});

test('default expense date', () => {
  assert.equal(defaultExpenseDate('2026-11', nov28), '2026-11-28');
  assert.equal(defaultExpenseDate('2026-10', nov28), '2026-10-01');
});
```

`lib/budget.test.ts`:

```ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeRunway } from './budget.ts';

const nov28 = new Date(2026, 10, 28, 12);

test('no budget means no runway', () => {
  assert.equal(computeRunway(null, 500, '2026-11', nov28), null);
  assert.equal(computeRunway(0, 500, '2026-11', nov28), null);
});

test('current month pace', () => {
  const r = computeRunway(60000, 42380, '2026-11', nov28)!;
  assert.equal(r.daysInMonth, 30);
  assert.equal(r.dayOfCalc, 28);
  assert.equal(r.daysRemaining, 2);
  assert.equal(r.remainingBudget, 17620);
  assert.equal(r.safeDailyAllowance, 8810);
  assert.equal(r.isPaceOver, false);
  assert.equal(r.exhaustionDays, 11);
  assert.equal(r.isCurrentMonth, true);
});

test('over budget', () => {
  const r = computeRunway(60000, 70000, '2026-11', nov28)!;
  assert.equal(r.safeDailyAllowance, 0);
  assert.equal(r.exhaustionDays, 0);
  assert.equal(r.isPaceOver, true);
});

test('past month uses the whole month', () => {
  const r = computeRunway(60000, 31000, '2026-10', nov28)!;
  assert.equal(r.dayOfCalc, 31);
  assert.equal(r.daysRemaining, 0);
  assert.equal(r.safeDailyAllowance, 29000);
  assert.equal(r.exhaustionDayFormatted, null);
});
```

- [ ] **Step 2: Add the test script and TS flag**

`package.json` scripts: add `"test": "node --test lib/*.test.ts"` and change `check` to `"npm run typecheck && npm run lint && npm run format:check && npm run test"`.

`tsconfig.json` `compilerOptions`: add `"allowImportingTsExtensions": true` (allowed because `noEmit` is already `true`; needed so tests can import `./month.ts` the way Node requires).

- [ ] **Step 3: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — `Cannot find module '.../lib/month.ts'`.

- [ ] **Step 4: Implement `lib/month.ts`**

```ts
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
```

- [ ] **Step 5: Implement `lib/budget.ts`** (same maths as `app/page.tsx:285-350`, parameterised on `now`)

```ts
export interface Runway {
  daysInMonth: number;
  dayOfCalc: number;
  daysRemaining: number;
  dailyAverage: number;
  projectedSpend: number;
  remainingBudget: number;
  safeDailyAllowance: number;
  isPaceOver: boolean;
  projectedOverspend: number;
  dailyPaceDiff: number;
  exhaustionDays: number | null;
  exhaustionDayFormatted: string | null;
  isCurrentMonth: boolean;
}

export function computeRunway(
  budget: number | null,
  spent: number,
  month: string,
  now = new Date(),
): Runway | null {
  if (!budget || budget <= 0) return null;

  const [year, mon] = month.split('-').map(Number);
  const isCurrentMonth = now.getFullYear() === year && now.getMonth() + 1 === mon;
  const daysInMonth = new Date(year, mon, 0).getDate();
  const dayOfCalc = isCurrentMonth ? Math.max(1, now.getDate()) : daysInMonth;

  const daysRemaining = Math.max(0, daysInMonth - dayOfCalc);
  const dailyAverage = spent / dayOfCalc;
  const projectedSpend = isCurrentMonth ? spent + dailyAverage * daysRemaining : spent;
  const remainingBudget = budget - spent;
  const safeDailyAllowance =
    daysRemaining > 0 ? Math.max(0, remainingBudget / daysRemaining) : remainingBudget;

  const exhaustionDays =
    dailyAverage > 0 && remainingBudget > 0
      ? Math.floor(remainingBudget / dailyAverage)
      : remainingBudget <= 0
        ? 0
        : null;
  const exhaustionDate =
    exhaustionDays !== null && isCurrentMonth
      ? new Date(year, mon - 1, dayOfCalc + exhaustionDays)
      : null;

  return {
    daysInMonth,
    dayOfCalc,
    daysRemaining,
    dailyAverage,
    projectedSpend,
    remainingBudget,
    safeDailyAllowance,
    isPaceOver: projectedSpend > budget,
    projectedOverspend: Math.max(0, projectedSpend - budget),
    dailyPaceDiff: Math.max(0, dailyAverage - safeDailyAllowance),
    exhaustionDays,
    exhaustionDayFormatted: exhaustionDate
      ? exhaustionDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
      : null,
    isCurrentMonth,
  };
}
```

Note: the over-budget test expects `isPaceOver: true` because projected (70000 + 2500×2) > 60000. The past-month test expects `exhaustionDays` to be `floor(29000 / 1000) = 29`, but `exhaustionDayFormatted` to be `null` (not the current month), matching the old behaviour.

- [ ] **Step 6: Run tests to verify they pass**

Run: `npm test`
Expected: PASS, 7 tests, 0 failures.

- [ ] **Step 7: Run project checks**

Run: `npm run check && npm run build`
Expected: both succeed. If `next build` rejects `allowImportingTsExtensions`, exclude the tests from it instead: remove the flag, add `"lib/*.test.ts"` to `tsconfig.json` `exclude`, and confirm `npm test` still passes.

- [ ] **Step 8: Commit**

```bash
git add lib/month.ts lib/budget.ts lib/month.test.ts lib/budget.test.ts package.json tsconfig.json
git commit -m "feat: add month and runway helpers with node tests"
```

---

### Task 2: Style kit

**Files:**

- Modify: `app/globals.css` (additive — old classes stay until Task 9), `app/layout.tsx`, `app/manifest.ts`
- Create: `components/ui/Button.tsx`, `Chip.tsx`, `Field.tsx`, `Bar.tsx`, `Section.tsx`, `Sheet.tsx`, `Empty.tsx`, `Skeleton.tsx`, `useWide.ts`

**Interfaces:**

- Produces (default exports unless noted):
  - `Button(props: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'solid' | 'outline' | 'text' | 'danger' })`
  - `Chip(props: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean })`
  - `Field.tsx` named: `Label({ htmlFor, children })`, `inputClass: string`, `AmountInput(props: InputHTMLAttributes<HTMLInputElement>)`
  - `Bar({ value: number; max: number; label: string; className?: string })`
  - `Section({ title: string; action?: ReactNode; children: ReactNode; className?: string })`
  - `Sheet({ open: boolean; onClose: () => void; title: string; children: ReactNode })`. Children render only while open, so forms reset on every open.
  - `Empty({ title: string; children?: ReactNode })`
  - `Skeleton.tsx` named: `ScreenSkeleton()`
  - `useWide(): boolean`
  - CSS utilities: `label` (11px caps muted), `kicker` (11px caps accent semibold), `row` (ruled list row ≥44px), `figure` (serif headline number)

- [ ] **Step 1: Add tokens and base styles to `app/globals.css`**

Replace lines 1–7 (`@import` through the `@theme` block) with:

```css
@import 'tailwindcss';

@custom-variant dark (&:where(.dark, .dark *));

:root {
  --paper: #f2ede3;
  --ink: #141210;
  --muted: #6b645a;
  --rule: #cfc6b5;
  --track: #ddd5c6;
  --accent: #c2361f;
}

.dark {
  --paper: #15130f;
  --ink: #ede6d8;
  --muted: #9a9183;
  --rule: #34302a;
  --track: #2a2620;
  --accent: #e2573f;
}

@theme inline {
  --color-paper: var(--paper);
  --color-ink: var(--ink);
  --color-muted: var(--muted);
  --color-rule: var(--rule);
  --color-track: var(--track);
  --color-accent: var(--accent);
  --font-serif: var(--font-instrument-serif), Georgia, serif;
  --font-sans: var(--font-instrument-sans), system-ui, sans-serif;
}

@utility label {
  font-size: 11px;
  line-height: 1.2;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted);
}

@utility kicker {
  font-size: 11px;
  line-height: 1.2;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  font-weight: 600;
  color: var(--accent);
}

@utility row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  min-height: 2.75rem;
  padding-block: 0.625rem;
  border-bottom: 1px solid var(--rule);
}

@utility figure {
  font-family: var(--font-serif);
  line-height: 0.95;
  letter-spacing: -0.02em;
}

:focus-visible {
  outline: 2px solid var(--ink);
  outline-offset: 2px;
}

html:has(dialog[open]) {
  overflow: hidden;
}

.sheet {
  margin: auto 0 0;
  width: 100%;
  max-width: 100%;
  max-height: 92dvh;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--ink);
}

.sheet::backdrop {
  background: rgb(0 0 0 / 0.4);
}

.sheet-body {
  max-height: 92dvh;
  overflow-y: auto;
  background: var(--paper);
  border-top: 2px solid var(--ink);
  padding: 1rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom));
}

.sheet[open] .sheet-body {
  animation: sheet-up 200ms ease-out;
}

@keyframes sheet-up {
  from {
    transform: translateY(24px);
    opacity: 0;
  }
}

@media (min-width: 1024px) {
  .sheet {
    margin: auto;
    max-width: 32rem;
  }
  .sheet-body {
    border: 2px solid var(--ink);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sheet[open] .sheet-body {
    animation: none;
  }
  html,
  body {
    transition: none;
  }
}
```

Keep the rest of the file (scrollbar, old `glass-*` etc.) for now. Task 9 removes it.

- [ ] **Step 2: Fonts and theme colour in `app/layout.tsx`**

```tsx
import { Instrument_Sans, Instrument_Serif } from 'next/font/google';

const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
});
const sans = Instrument_Sans({ subsets: ['latin'], variable: '--font-instrument-sans' });
```

- Remove the `Inter` import and the `inter` constant.
- `themeColor`: light `#F2EDE3`, dark `#15130F`.
- `<html lang="en" className={`dark ${serif.variable} ${sans.variable}`} suppressHydrationWarning>`. The store toggles only the `dark` class with `classList`, so the font variable classes survive.
- `<body className="min-h-dvh bg-paper font-sans text-ink antialiased">`. This drops `bg-ambient-mesh`, slate text colours and `inter.className`.

`app/manifest.ts`: `background_color` and `theme_color` → `'#15130F'` (the default theme is dark).

- [ ] **Step 3: Create `components/ui/Button.tsx`**

```tsx
import type { ButtonHTMLAttributes } from 'react';

type Variant = 'solid' | 'outline' | 'text' | 'danger';

const variants: Record<Variant, string> = {
  solid: 'bg-ink text-paper hover:opacity-90',
  outline: 'border border-ink text-ink hover:bg-ink hover:text-paper',
  text: 'text-ink underline-offset-4 hover:underline',
  danger: 'border border-accent text-accent hover:bg-accent hover:text-paper',
};

export default function Button({
  variant = 'solid',
  type = 'button',
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 px-4 text-xs font-semibold tracking-[0.08em] uppercase transition-opacity disabled:pointer-events-none disabled:opacity-40 ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
```

- [ ] **Step 4: Create `components/ui/Chip.tsx`**

```tsx
import type { ButtonHTMLAttributes } from 'react';

export default function Chip({
  selected,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`inline-flex min-h-11 shrink-0 items-center gap-2 border px-3 text-sm ${
        selected ? 'border-ink bg-ink text-paper' : 'border-ink/30 text-ink hover:border-ink'
      } ${className}`}
      {...props}
    />
  );
}
```

- [ ] **Step 5: Create `components/ui/Field.tsx`**

```tsx
import type { InputHTMLAttributes, ReactNode } from 'react';

export function Label({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="label mb-1 block">
      {children}
    </label>
  );
}

export const inputClass =
  'w-full min-h-11 border-0 border-b border-rule bg-transparent py-2 text-base text-ink placeholder:text-muted focus:border-ink focus:outline-none';

export function AmountInput({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="border-ink flex items-baseline gap-1 border-b-2">
      <span className="text-muted font-serif text-4xl" aria-hidden="true">
        ₹
      </span>
      <input
        type="number"
        inputMode="decimal"
        min="0"
        step="any"
        className={`figure text-ink placeholder:text-track w-full bg-transparent text-5xl focus:outline-none ${className}`}
        {...props}
      />
    </div>
  );
}
```

- [ ] **Step 6: Create `components/ui/Bar.tsx`**

```tsx
export default function Bar({
  value,
  max,
  label,
  className = '',
}: {
  value: number;
  max: number;
  label: string;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  const over = max > 0 && value > max;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={`bg-track h-1.5 ${className}`}
    >
      <div className={`h-full ${over ? 'bg-accent' : 'bg-ink'}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
```

- [ ] **Step 7: Create `components/ui/Section.tsx`, `Empty.tsx`, `Skeleton.tsx`**

```tsx
// Section.tsx
import type { ReactNode } from 'react';

export default function Section({
  title,
  action,
  children,
  className = '',
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`border-ink border-t-2 pt-2 ${className}`}>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-2xl">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}
```

```tsx
// Empty.tsx
import type { ReactNode } from 'react';

export default function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="py-10 text-center">
      <p className="font-serif text-2xl">{title}</p>
      {children && <div className="text-muted mt-3 text-sm">{children}</div>}
    </div>
  );
}
```

```tsx
// Skeleton.tsx
export function ScreenSkeleton() {
  return (
    <div className="animate-pulse space-y-4 pt-6 motion-reduce:animate-none" aria-busy="true">
      <div className="bg-track h-3 w-24" />
      <div className="bg-track h-14 w-56" />
      <div className="bg-track h-1.5 w-full" />
      <div className="space-y-3 pt-6">
        <div className="bg-track h-10" />
        <div className="bg-track h-10" />
        <div className="bg-track h-10" />
      </div>
    </div>
  );
}
```

- [ ] **Step 8: Create `components/ui/Sheet.tsx`**

```tsx
'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

export default function Sheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className="sheet"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // ponytail: the dialog has no padding, so a click whose target is the dialog itself is a backdrop click
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {open && (
        <div className="sheet-body">
          <header className="border-ink mb-4 flex items-center justify-between border-b-2 pb-1">
            <h2 className="font-serif text-2xl">{title}</h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-3 grid size-11 place-items-center"
            >
              <X size={18} />
            </button>
          </header>
          {children}
        </div>
      )}
    </dialog>
  );
}
```

- [ ] **Step 9: Create `components/ui/useWide.ts`**

```ts
'use client';

import { useSyncExternalStore } from 'react';

const query = '(min-width: 1024px)';

export function useWide(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
```

- [ ] **Step 10: Verify**

Run: `npm run check && npm run build`
Expected: both pass. The old screens still render, now on cream/near-black paper with the new fonts, because the body colours changed. That is expected in the middle of the redesign.

- [ ] **Step 11: Commit**

```bash
git add app/globals.css app/layout.tsx app/manifest.ts components/ui
git commit -m "feat(ui): add Broadsheet tokens, fonts and shared parts"
```

---

### Task 3: App shell, route group and shell sheets

**Files:**

- Move: `app/page.tsx` → `app/(app)/page.tsx`; `app/analytics/page.tsx` → `app/(app)/analytics/page.tsx` (`git mv`, contents unchanged in this task)
- Create: `app/(app)/layout.tsx`, `components/shell/ShellContext.tsx`, `AppShell.tsx`, `Masthead.tsx`, `TabBar.tsx`, `components/sheets/AddExpenseSheet.tsx`, `NewCategorySheet.tsx`, `MonthPickerSheet.tsx`, `SettingsSheet.tsx`, `components/categories/constants.ts`

**Interfaces:**

- Consumes: Task 1 helpers; Task 2 parts; `useStore()`, `useToast()`
- Produces:
  - `useShell(): { openAddExpense: (categoryId?: string) => void; openNewCategory: () => void; openMonthPicker: () => void; openSettings: () => void }`
  - `constants.ts`: `PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'NetBanking'] as const`; `type PaymentMethod = (typeof PAYMENT_METHODS)[number]`; `PRESET_COLORS` (copy the 11 values from `components/CategoryHubModal.tsx:63-75`); `EMI_TENURES = [3, 6, 9, 12, 24]`; `CONVERT_TENURES = [3, 6, 9, 12]` (the two lists differ on purpose, matching the current pop-ups)

- [ ] **Step 1: Move pages into the route group**

```bash
mkdir -p "app/(app)/analytics"
git mv app/page.tsx "app/(app)/page.tsx"
git mv app/analytics/page.tsx "app/(app)/analytics/page.tsx"
```

URLs stay `/` and `/analytics`.

- [ ] **Step 2: Create `components/categories/constants.ts`** with the values listed under Interfaces.

- [ ] **Step 3: Create `components/shell/ShellContext.tsx`**

```tsx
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
```

- [ ] **Step 4: Create `components/shell/AppShell.tsx`**

```tsx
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
          <main className="pt-5">{children}</main>
        </div>
      </div>

      <button
        type="button"
        onClick={() => api.openAddExpense()}
        aria-label="Add expense"
        className="bg-ink text-paper fixed right-5 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-30 grid size-14 place-items-center rounded-full lg:right-10 lg:bottom-10"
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
```

`app/(app)/layout.tsx`:

```tsx
import AppShell from '@/components/shell/AppShell';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
```

- [ ] **Step 5: Create `components/shell/TabBar.tsx`**

- Items: `{ href: '/', label: 'Today' }`, `/categories` "Categories", `/analytics` "Analytics", `/search` "Search".
- An item is active when `href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')`.
- Use `next/link` with `aria-current={active ? 'page' : undefined}`.
- **Phone:** `<nav aria-label="Main">` is `fixed inset-x-0 bottom-0 z-20 grid grid-cols-4 border-t-2 border-ink bg-paper pb-[env(safe-area-inset-bottom)]`. Each link is `min-h-14 grid place-items-center text-[11px] tracking-[0.08em] uppercase`. The active one gets `font-semibold underline underline-offset-4`.
- **Desktop (`lg:`):** `lg:sticky lg:top-0 lg:h-dvh lg:grid-cols-1 lg:content-start lg:border-t-0 lg:border-r-2 lg:pt-24`. Links are left-aligned `lg:px-6`. The active one gets `lg:text-accent`.
- No icons.

- [ ] **Step 6: Create `components/shell/Masthead.tsx`**

- Store: `selectedMonth`, `goToPreviousMonth`, `goToNextMonth`. Shell: `openMonthPicker`, `openSettings`.
- `<header className="flex items-end justify-between gap-2 border-b-2 border-ink pt-5 pb-1">`
- Left: `<Link href="/" className="font-serif text-[32px] leading-none">Expensi</Link>`.
- Right group, in order:
  - Previous-month button `ChevronLeft` (`aria-label="Previous month"`, `size-11`).
  - Month button that opens the picker. It shows `monthShort(selectedMonth)` below `sm` and `monthTitle(selectedMonth)` from `sm` up, as `text-xs font-semibold uppercase tracking-[0.1em]`, `aria-label="Choose month"`.
  - Next-month button `ChevronRight` (`aria-label="Next month"`).
  - Settings button `Settings2` (`aria-label="Settings"`).
- Check: at 390px wide nothing wraps (wordmark ≈ 105px, plus 3 × 44px buttons, plus "NOV 2026" ≈ 70px, total ≈ 307px, inside 350px).

- [ ] **Step 7: Create `components/sheets/MonthPickerSheet.tsx`** (carries over `components/MonthPickerModal.tsx` logic)

- Props `{ open: boolean; onClose: () => void }`. Store: `selectedMonth`, `setSelectedMonth`, `stats`, `expenses`.
- `<Sheet title="Choose month">`
- **"Months with entries":** a wrapping list of `Chip`s built from `new Set([...(stats.recordedMonths ?? []), ...expenses.map((e) => e.month)])`, sorted descending, labels from `monthShort`. The selected month is `selected`. A click sets the month and closes.
- **Year row:** previous-year button, the year in `font-serif text-3xl`, next-year button. Year state starts from `selectedMonth` on each open; the sheet remounts its children, so `useState` initialiser is enough.
- **Month grid:** a 3-column grid of 12 buttons with three-letter month names (`'Jan'…'Dec'`).
  - The selected month gets `bg-ink text-paper`.
  - The real current month gets a 2px `border-b-2 border-accent` underline when it isn't selected.
  - Each button is `min-h-11 border border-rule`.
- `Button variant="outline"` "Go to this month" calls `setSelectedMonth(currentMonth())` and closes.

- [ ] **Step 8: Create `components/sheets/NewCategorySheet.tsx`** (logic from `CategoryHubModal.tsx:305-330`)

- Props `{ open: boolean; onClose: () => void }`. Store: `addCategory`, `selectedMonth`. Toast.
- Fields:
  - Name: text, required, `autoFocus`.
  - Monthly limit: number, optional, placeholder "No limit".
  - Colour: `PRESET_COLORS` as 11 square swatch buttons, each `size-11` with an inner `size-6` colour square, `aria-label={color}`, `aria-pressed`. The selected one gets `outline outline-2 outline-ink`. Default is `PRESET_COLORS[6]` (`#6366f1`, same as today).
- Submit:
  - An empty name shows `toast.warning('Enter a category name')`.
  - Otherwise call `addCategory({ name: name.trim(), limit: isNaN(limit) ? 0 : limit, color })`, then `toast.success('Category created', `${name} added to ${monthTitle(selectedMonth)}`)` and close.
  - Disable the button while saving.
- Button: "Create category".

- [ ] **Step 9: Create `components/sheets/AddExpenseSheet.tsx`** (logic from `CategoryHubModal.tsx:351-411`)

- Props `{ open: boolean; initialCategoryId?: string; onClose: () => void; onNeedCategory: () => void }`.
- Store: `categories`, `selectedMonth`, `addExpense`, `createEmiSchedule`, `formatINR`.
- State:
  - `amount` (string)
  - `categoryId`: `initialCategoryId` if it is in `categories`, else `categories[0]?.id`
  - `paymentMethod`: `'UPI'`
  - `description`
  - `date`: `defaultExpenseDate(selectedMonth)`
  - `isRecurring`: `false`
  - `isEmi`: `false`
  - `tenure`: `6`
- `<Sheet title="New expense">`. If `categories.length === 0`, show `Empty title="No categories yet"`, with the text "Expenses belong to a category. Create one first." and a "New category" button (`onClose(); onNeedCategory();`). Otherwise:
  1. `AmountInput` with `autoFocus`, `aria-label` "Total amount" when `isEmi`, else "Amount".
  2. `Label` "Category" and a horizontally scrolling row (`flex gap-2 overflow-x-auto`) of `Chip`s, each with an 8px colour square before the name.
  3. If not EMI: `Label` "Paid with" and a `PAYMENT_METHODS` chip row.
  4. Note: `inputClass` text, placeholder "What was it for?".
  5. Date: `type="date"`, `inputClass`.
  6. Toggles: `Chip` "Recurring bill" (hidden in EMI mode) and `Chip` "Split as EMI".
  7. In EMI mode: `Label` "Months", a chip row of `EMI_TENURES` ("3 mo" …), and a muted line `${formatINR(Math.round(amount / tenure))} a month for ${tenure} months`.
  8. Submit `Button` full width. Labels: `Add ${formatINR(amount)} to ${categoryName}` (normal), `Create ${tenure}-month EMI` (EMI), or "Add expense" when the amount is empty.
- Submit logic is identical to the old handler:
  - Amount `<= 0` or NaN shows `toast.warning('Enter an amount above zero')`.
  - EMI calls `createEmiSchedule({ categoryId, description: description || 'EMI Purchase', startDate: date || `${selectedMonth}-01`, totalAmount, tenure })`, then `toast.success('EMI plan created', `${formatINR(total)} split across ${tenure} months`)`.
  - Normal calls `addExpense({ categoryId, amount, date: date || `${selectedMonth}-01`, description: description || 'Expense', paymentMethod, isRecurring })`, then `toast.success('Expense added', `${formatINR(amount)} added to ${categoryName}`)`.
  - The sheet closes on success. `catch` shows `toast.error('Could not add the expense')`.

- [ ] **Step 10: Create `components/sheets/SettingsSheet.tsx`**

- Store: `user`, `theme`, `toggleTheme`, `signOut`, `selectedMonth`, `expenses`, `categories`, `allExpenses`, `allCategories`, `monthlyBudget`. Router, toast.
- `<Sheet title="Settings">`:
  - The signed-in line: `user.name || user.email` in serif, `user.email` muted beneath.
  - **Appearance:** one `row` "Dark mode" with a `Chip selected={theme === 'dark'}` showing "On"/"Off" that calls `toggleTheme`.
  - **Export:** three `row` buttons:
    - "This month (CSV)" calls `exportToCSV(expenses, categories, `expensi_${selectedMonth}.csv`)`, then toast `CSV downloaded`, `${expenses.length} entries for ${monthTitle(selectedMonth)}`.
    - "All months (CSV)" calls `exportToCSV(allExpenses, allCategories, 'expensi_all_months.csv')`, then toast `${allExpenses.length} entries`.
    - "Full backup (JSON)" calls `exportToJSON({ monthlyBudget, categories: allCategories, expenses: allExpenses }, 'expensi_backup.json')`. The last two fix the month-only export bug noted in the spec.
  - **Sign out:** `Button variant="outline"` calls `await signOut(); toast.info('Signed out'); router.replace('/auth')`.

- [ ] **Step 11: Remove the duplicate ⌘K from the old Today page**

In `app/(app)/page.tsx`, delete the `useEffect` that toggles `setIsSearchModalOpen` on ⌘K (old lines 266-276). The shell now owns ⌘K. The old page keeps working otherwise; Task 6 replaces it.

- [ ] **Step 12: Verify**

Run: `npm run check && npm run build`
Expected: pass. The build lists routes `/`, `/analytics`, `/auth`.

Manual check (`npm run dev`, logged in):

- The masthead and tabs show around the old dashboard.
- "+" opens the add sheet.
- Escape and a backdrop click close it.
- Adding an expense updates the totals.
- The month arrows and picker change the month.
- Settings toggles the theme.
- `/categories` and `/search` show 404 until Tasks 4–5, which is expected.

- [ ] **Step 13: Commit**

```bash
git add -A app components
git commit -m "feat(shell): add app shell with tabs, masthead and shell sheets"
```

---

### Task 4: Categories and Category screens

**Files:**

- Create: `app/(app)/categories/page.tsx`, `app/(app)/categories/[id]/page.tsx`, `components/categories/CategoriesView.tsx`, `CategoryList.tsx`, `CategoryDetail.tsx`, `EntrySheet.tsx`, `CategoryEditSheet.tsx`, `MergeSheet.tsx`

**Interfaces:**

- Consumes: `useShell().openAddExpense(categoryId)`, `openNewCategory()`; constants; Task 2 parts; store `categories`, `expenses`, `selectedMonth`, `loading`, `initialLoading`, `editExpense`, `deleteExpense`, `createEmiSchedule`, `editCategory`, `deleteCategory`, `formatINR`.
- Produces: `CategoriesView({ selectedId?: string })`.

- [ ] **Step 1: Pages**

```tsx
// app/(app)/categories/page.tsx
import CategoriesView from '@/components/categories/CategoriesView';

export default function CategoriesPage() {
  return <CategoriesView />;
}
```

```tsx
// app/(app)/categories/[id]/page.tsx
import CategoriesView from '@/components/categories/CategoriesView';

export default async function CategoryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CategoriesView selectedId={id} />;
}
```

- [ ] **Step 2: `CategoriesView`**

- If `initialLoading || loading`, show `ScreenSkeleton`.
- Layout: `lg:grid lg:grid-cols-[20rem_1fr] lg:gap-10`.
- **Phone:** with no `selectedId`, show only `CategoryList`. With `selectedId`, show only `CategoryDetail`, plus a "‹ All categories" link to `/categories` above it (`lg:hidden`).
- **Desktop:** always show both. The detail shows `selectedId ?? categories[0]?.id`.
- Holds desktop drag state: `dragged: { type: 'expense'; expense: Expense } | { type: 'category'; category: Category } | null`, and `mergeSource/mergeTarget` for the merge confirmation, which opens `MergeSheet` in confirm mode.
- A category missing from this month (old link, or a month switch) shows `Empty title="Not in this month"`, "This category belongs to another month." and a link "See this month's categories" to `/categories`. Never redirect automatically: month data arrives after the URL changes.

- [ ] **Step 3: `CategoryList`**

- Header `Section title="Categories"` with action `Button variant="text"` "+ New" that calls `openNewCategory()`.
- No categories: `Empty title="No categories for this month"` with a "New category" button.
- Each row is a `Link href={`/categories/${c.id}`}`:
  - Left: 8px colour square, name, and a muted line `${count} entr${count === 1 ? 'y' : 'ies'}`.
  - Right: `formatINR(c.spent)` `tabular-nums`, and ` / ${formatINR(c.limit)}` muted when `c.limit > 0`.
  - Under it, `Bar value={c.spent} max={c.limit}` when there is a limit.
  - `Over by ${formatINR(c.spent - c.limit)}` in `text-accent text-xs font-semibold` when over.
  - `aria-current="page"` and a `bg-track/50` background on the selected row on desktop.
- **Desktop drag** (only when `useWide()`):
  - Rows are `draggable` (`type: 'category'`).
  - `onDragOver` → `preventDefault()`.
  - `onDrop`, carrying over `CategoryHubModal.tsx:686-724` behaviour:
    - Dropped expense from another category: `await editExpense(id, { categoryId: c.id })`, then `toast.success(`Moved to ${c.name}`, `"${desc}" moved to ${c.name}`)`.
    - Dropped category ≠ this one: open the merge confirmation.
  - The row being dragged over gets `outline outline-2 outline-dashed outline-ink` and a `label` "Drop to move here" or "Drop to merge".
  - Keep drag state in React (`dragged`), not `dataTransfer` JSON. Still set `e.dataTransfer.setData('text/plain', id)` because Firefox needs it.

- [ ] **Step 4: `CategoryDetail`**

- **Header:**
  - `kicker` with the category's colour square and `monthTitle(selectedMonth)`.
  - `figure text-5xl` `formatINR(spent)`.
  - With a limit: the muted line `of ${formatINR(limit)} · ${Math.round(pct)}% used · ${share}% of this month`, then `Bar`, and either `Over by …` in accent or `${formatINR(limit - spent)} left`.
  - Without a limit: `No limit · ${share}% of this month`.
  - The share and remaining maths come from `CategoryHubModal.tsx:262-270`.
- **Actions row:** `Button` "Add expense" calls `openAddExpense(category.id)`. Then `Button variant="outline"` "Edit" opens `CategoryEditSheet`, "Merge" opens `MergeSheet` in pick mode, and "Delete" opens `MergeSheet` in delete mode.
- **Entries:** `Section title={`Entries (${filtered.length})`}`.
  - A filter input (`inputClass`, placeholder "Filter entries", `type="search"`). Filtering is identical to `CategoryHubModal.tsx:242-256`.
  - The list is sorted newest first.
  - Each entry is a `row` button that opens `EntrySheet`:
    - Left: description, and the muted line `${shortDate(date)} · ${paymentMethod ?? 'UPI'}`.
    - EMI entries add `· EMI ${installmentIndex}/${totalTenure}` and recurring ones `· Recurring`.
    - Right: `formatINR(amount)` `tabular-nums`.
  - Rows are `draggable` on desktop (`type: 'expense'`). While a move is in flight, hide the row (old `optimisticMovingExpenseIds` behaviour).
  - Empty: "No entries in {name} for {month}." or "Nothing matches that filter."

- [ ] **Step 5: `EntrySheet`** (one sheet, internal `mode: 'menu' | 'edit' | 'convert' | 'move' | 'delete'`)

- Props `{ expense: Expense | null; onClose: () => void }`. `open={expense !== null}`. The title follows the mode: the entry's description, "Edit entry", "Split as EMI", "Move to", "Delete entry".
- **menu:** a summary (amount in `figure text-4xl`, date, method), then `row` buttons:
  - "Edit"
  - "Split as EMI" (only `!expense.isEmi`)
  - "Move to another category"
  - "Delete" (`text-accent`)
- **edit:** amount, description, date, payment chips and a recurring chip. Save calls `editExpense(id, { amount: parseFloat, description: description || 'Expense', date, paymentMethod, isRecurring })` and `toast.success('Entry updated')`. Logic is from `CategoryHubModal.tsx:413-445`.
- **convert:** `CONVERT_TENURES` chips, default 6, with the line `${formatINR(amount / t)} a month`. Confirm calls `createEmiSchedule({ categoryId: expense.categoryId, description, startDate: date, totalAmount: amount, tenure })` and then `deleteExpense(expense.id)`, in that order exactly as `CategoryHubModal.tsx:459-479`. Then `toast.success('Split into EMI', `${t} monthly instalments`)`.
- **move:** a list of the other categories this month as `row` buttons with colour squares. A pick calls `editExpense(id, { categoryId })` and then `toast.success(`Moved to ${name}`)`.
- **delete:**
  - Non-EMI: the text "Delete this entry? This can't be undone.", a `danger` button "Delete" calling `deleteExpense(id)` with `toast.success('Entry deleted')`, and "Keep".
  - EMI (from `CategoryHubModal.tsx:1415-1460`): the text "This is instalment {i} of {n}. Delete just this month, or the whole plan?" and three buttons:
    - `danger` "Delete this month only" calls `deleteExpense(id, false)` with toast "Instalment deleted".
    - `danger` "Delete whole EMI plan" calls `deleteExpense(id, true)` with toast "EMI plan deleted".
    - "Keep" closes.
- Every action closes the sheet on success. `catch` shows `toast.error('Something went wrong', 'Please try again')`.

- [ ] **Step 6: `CategoryEditSheet`**

- Name, limit (empty = 0) and colour swatches (same markup as `NewCategorySheet`), prefilled.
- Save calls `editCategory(id, { name: name.trim(), limit, color })` and `toast.success('Category updated')`. An empty name shows a warning.

- [ ] **Step 7: `MergeSheet`** (props: `mode: 'pick' | 'confirm' | 'delete' | null`, `source: Category`, `target?: Category`, `onClose`)

- **pick:** the title is `Merge ${source.name} into…`, listing the other categories. A pick switches to confirm with that target.
- **confirm:** the text `Move all ${n} entries from ${source} into ${target}? ${source} stays, empty.` Button "Move all" runs the logic of `CategoryHubModal.tsx:332-349` exactly:
  - With zero entries: `toast.info('Nothing to move', …)`.
  - Otherwise: `Promise.all(editExpense(id, { categoryId: target.id }))` for this month's entries, then a toast, then `router.push(`/categories/${target.id}`)`.
- **delete:** the text `Delete ${name} and its ${n} entries? This can't be undone.` A `danger` "Delete category" button calls `deleteCategory(id)`, then `toast.success('Category deleted')`, then `router.push('/categories')`.

- [ ] **Step 8: Point the old dashboard at the new screens**

In `app/(app)/page.tsx`:

- Replace every `setIsCategoryHubOpen(true)` / `setHubInitialCategoryId(x)` pair with `router.push(x ? `/categories/${x}` : '/categories')`.
- Remove the `CategoryHubModal` import and element, and the two hub state hooks.

Then `git rm components/CategoryHubModal.tsx`.

- [ ] **Step 9: Verify**

Run: `npm run check && npm run build`
Expected: pass. The routes include `/categories` and `/categories/[id]`.

Manual check at 390px and 1440px, both themes:

- Create a category.
- Add an expense from the category.
- Edit it.
- Split it as EMI. Instalments appear in the next months.
- Delete one instalment, then the whole plan.
- Move an entry with "Move to".
- Merge two categories.
- Rename the category and change its limit and colour.
- Delete a category.
- On desktop, drag an entry onto another category and drag a category onto another.

- [ ] **Step 10: Commit**

```bash
git add -A app components
git commit -m "feat(categories): add categories and category screens"
```

---

### Task 5: Search screen

**Files:**

- Create: `app/(app)/search/page.tsx`
- Modify: `app/(app)/page.tsx` (remove the `GlobalSearchModal` import, element, state and handler)
- Delete: `components/GlobalSearchModal.tsx`

**Interfaces:**

- Consumes: store `allExpenses`, `allCategories`, `setSelectedMonth`, `formatINR`; `shortDate`, `monthShort`.

- [ ] **Step 1: Build the page** (filter logic carried over verbatim from `GlobalSearchModal.tsx:55-90`: query matches description, category name, amount, date or method; category, method and EMI-only filters; method for EMI entries counts as `'Card'`; newest first)

- `'use client'`. The input is focused on mount: `autoFocus`, `type="search"`, `placeholder="Search entries, categories, amounts"`, in `figure text-3xl` with a `border-b-2 border-ink` underline.
- Filters are three horizontally scrolling chip rows:
  - Category: "All" plus `allCategories`. Show each category name once: de-duplicate by `name`, and a chip filters by every id with that name. Today every month's copy of the same name appears separately, which floods the row.
  - Method: "All" plus `PAYMENT_METHODS`.
  - A single `Chip` "EMI only".
- The result count is a `label`: `${n} result${n === 1 ? '' : 's'}`.
- Results are `row` buttons:
  - Description, plus a muted `${shortDate(date)} ${year} · ${categoryName} · ${method}`.
  - Amount on the right.
  - A click calls `setSelectedMonth(exp.month)` and then `router.push(`/categories/${exp.categoryId}`)`.
- Render at most 200 rows, with a muted note "Showing the latest 200. Refine your search to see more." when cut. `ponytail: 200-row cap; add paging if people search very large histories.`
- Empty query with no filters: show the 20 most recent entries under `label` "Recent".
- No results: `Empty title="No matches"`.

- [ ] **Step 2: Clean up the dashboard** — remove the `GlobalSearchModal` import and JSX, `isSearchModalOpen`, the search pill button (route it to `/search` if kept until Task 6), and `handleSelectSearchedExpense`. Then `git rm components/GlobalSearchModal.tsx`.

- [ ] **Step 3: Verify**

Run: `npm run check && npm run build`.
Manual: ⌘K opens `/search`; typing filters; the filters combine; tapping a result from another month switches the month and opens the category with that entry listed.

- [ ] **Step 4: Commit**

```bash
git add -A app components
git commit -m "feat(search): add full-screen search"
```

---

### Task 6: Today screen

**Files:**

- Rewrite: `app/(app)/page.tsx`
- Create: `components/today/SpendHero.tsx`, `IncomeBlock.tsx`, `PaceBlock.tsx`, `AllTimeBlock.tsx`, `WhereItWent.tsx`, `LatestEntries.tsx`, `components/sheets/BudgetSheet.tsx`, `SalarySheet.tsx`, `RolloverSheet.tsx`
- Restyle in place: `components/SpendingAnalyticsCharts.tsx`
- Delete: `components/SalaryModal.tsx`, `RolloverBreakdownModal.tsx`, `MonthPickerModal.tsx`

**Interfaces:**

- Consumes: `computeRunway`, `monthTitle`, `shortDate`; store fields as listed per block.

- [ ] **Step 1: Page skeleton**

```tsx
'use client';
// imports …
export default function TodayPage() {
  const store = useStore();
  const [sheet, setSheet] = useState<'budget' | 'salary' | 'rollover' | null>(null);
  if (store.initialLoading || store.loading) return <ScreenSkeleton />;
  const spent = store.categories.reduce((s, c) => s + c.spent, 0);
  const activeBudget = store.effectiveBudget ?? store.monthlyBudget;
  const runway = computeRunway(activeBudget, spent, store.selectedMonth);
  // …
}
```

`spent` uses `categories.reduce(c.spent)` exactly as the old page (`app/page.tsx` old line 279), so the totals match.

Layout: `lg:grid lg:grid-cols-[1.1fr_1fr] lg:gap-12`. The left column holds SpendHero, IncomeBlock, PaceBlock and AllTimeBlock. The right column holds WhereItWent and LatestEntries. Below both, at full width, the month charts. On phone everything stacks in that order with `space-y-8`.

- [ ] **Step 2: `SpendHero`**
- `kicker` "This month" (or `monthTitle` when not the current month).
- `figure text-[64px]` `formatINR(spent)`.
- With a budget:
  - An italic serif line in `text-muted text-lg`: `${formatINR(remaining)} left · ${formatINR(runway.safeDailyAllowance)} a day`. When over: `Over budget by ${formatINR(-remaining)}` in accent.
  - `Bar value={spent} max={activeBudget} label="Budget used"`.
  - A `label` row: `${Math.round(pct)}% of ${formatINR(activeBudget)}` and a text button "Edit budget" that opens BudgetSheet.
- Without a budget: the muted line "No budget set for this month." and `Button variant="outline"` "Set a budget".
- Rollover (when `previousMonthSurplus?.surplus > 0`): a `row` button `+${formatINR(surplus)} carried from ${monthName}`, with right side "On" or "Paused". It opens RolloverSheet.

- [ ] **Step 3: `IncomeBlock`** (Section "Income"; logic from the old Card 2)
- With a salary: two columns split by a 1px `border-l border-ink`.
  - "Salary" `formatINR(salary)`.
  - "Saved" `${savingsRate}%`, or "Deficit" in accent when negative.
  - Then `Bar value={Math.max(0, savingsRate)} max={100} label="Savings rate"`, the muted line `${formatINR(netSavings)} saved`, and a text button "Edit salary".
- Without a salary: "Add your salary to track savings." and the button "Add salary".

- [ ] **Step 4: `PaceBlock`** (Section "Pace"; only when `runway`)
- "Safe to spend a day": `figure text-4xl` `formatINR(Math.round(runway.safeDailyAllowance))`.
- The line `${runway.daysRemaining} days left`, or `Month closed` when `daysRemaining === 0`.
- "You're spending" `${formatINR(Math.round(runway.dailyAverage))} a day`.
- Status in words:
  - When `isPaceOver` with `exhaustionDayFormatted`: `At this pace the budget runs out on ${date}` in accent.
  - When `isPaceOver` otherwise: `${formatINR(Math.round(dailyPaceDiff))} a day over a safe pace` in accent.
  - Otherwise: "On track".

- [ ] **Step 5: `AllTimeBlock`** (Section "All time", action `Link href="/analytics"` "Analytics →")
- `formatINR(stats.allTimeTotalSpent)` and `${stats.allTimeCount} entries`.
- Then, using the same three-way branch as the old Card 4:
  - When `fixedCommitments > 0`: "Bills & EMIs" and "Everything else", with a Bar of fixed vs spent.
  - Else when `stats.monthEmiTotal > 0`: "Active EMIs", with `${stats.monthEmiCount} instalments`.
  - Else: "Average entry", plus `This month is ${pct}% of all spending`.

- [ ] **Step 6: `WhereItWent`** (Section "Where it went", action link "All →" to `/categories`)
- Categories sorted by `spent` descending.
- Rows are the same as CategoryList rows (colour square, name, amount, limit bar, over text), linking to `/categories/${id}`.
- Empty: "No categories yet." with a button "New category" calling `useShell().openNewCategory()`.

- [ ] **Step 7: `LatestEntries`** (Section "Latest")
- The 5 newest of `expenses` (sort by `date` descending).
- Each row: description, the muted line `${shortDate} · ${categoryName}`, and the amount. It links to `/categories/${categoryId}`.
- Hidden when there are no expenses.

- [ ] **Step 8: Sheets**
- **`BudgetSheet`** (logic from old `handleUpdateBudget`/`handleClearBudget`):
  - An `AmountInput` prefilled with `monthlyBudget`, and the muted text "Leave empty to remove the budget."
  - Save calls `setMonthlyBudget(value or null)`. Toasts: `Budget saved`, `${formatINR(v)} for ${monthTitle}` or `Budget removed`.
  - `danger` "Remove budget" appears when `monthlyBudget` is set.
- **`SalarySheet`** (logic from `SalaryModal.tsx:42-60`):
  - An `AmountInput` prefilled with `salary ?? defaultSalary`, and a `Chip` "Use as my default salary" (default on) with muted help "Fills in every new month. You can still change a single month."
  - Save calls `setSalary(parsed, applyAsDefault)` with the same validation and toasts, in sentence case.
- **`RolloverSheet`** (values from `RolloverBreakdownModal.tsx:41-46`):
  - Two ruled tables. The first is "{prev month}": Base budget, + Carried in (if > 0), Total available, − Spent, Unspent. The second is "{this month}": Base budget, + Carried from {prev} (or "₹0, paused"), Budget this month.
  - Amounts are `tabular-nums`, right-aligned, with a 2px rule above each total.
  - The button `Pause rollover` or `Turn rollover on` calls `toggleRollover()` plus the old toast copy in sentence case. Then "Done".

- [ ] **Step 9: Restyle `SpendingAnalyticsCharts.tsx` in place** (logic unchanged; only classes, colours and copy)
- Wrap it in `Section title="This month in charts"`. The tabs become `Chip`s: "Daily", "Categories", "Paid with".
- Daily area chart:
  - Stroke `var(--ink)`, fill `var(--ink)` at `fillOpacity={0.06}`, no gradient `<defs>`.
  - Grid `stroke="var(--rule)"`, `vertical={false}`.
  - Axis ticks `fill: 'var(--muted)'`, `fontSize: 11`. A `ReferenceLine` at today in `var(--accent)`.
- Pie charts keep category colours from data. Payment method colours become four ink-family tints: `var(--ink)`, `var(--muted)`, `var(--rule)`, `var(--accent)` for UPI/Card/Cash/NetBanking.
- Tooltips become `bg-paper border border-ink p-3 text-xs`, with no `glass-panel`, rounded corners or shadow.

- [ ] **Step 10: Delete the replaced files**

```bash
git rm components/SalaryModal.tsx components/RolloverBreakdownModal.tsx components/MonthPickerModal.tsx
```

Confirm `rg "glass-|bg-ambient|SalaryModal|RolloverBreakdown|MonthPickerModal" "app/(app)/page.tsx" components/today components/sheets` returns nothing.

- [ ] **Step 11: Verify**

Run: `npm run check && npm run build`.

Manual check at 390px and 1440px, both themes, with these combinations:

- no budget
- under budget
- over budget
- past month
- with and without salary
- with and without a rollover surplus
- with and without EMIs

The numbers must match the old dashboard for the same account and month. Before starting this task, note spent, left, per day, saved and all-time from the old screen, and compare.

- [ ] **Step 12: Commit**

```bash
git add -A app components
git commit -m "feat(today): rebuild Today screen in Broadsheet style"
```

---

### Task 7: Analytics

**Files:**

- Rewrite JSX of: `app/(app)/analytics/page.tsx` (keep lines 276–645 logic: data, `rolloverTimelineData`, `metrics`, `filteredTransactions`, `handleJumpToMonth`)
- Create: `components/analytics/Kpis.tsx`, `Charts.tsx`, `MonthLedger.tsx`, `TransactionsTable.tsx`, `Tooltips.tsx`

**Interfaces:**

- Consumes: the existing `metrics`, `rolloverTimelineData`, `filteredTransactions`, filter state and setters, passed as props.

- [ ] **Step 1: Move the three tooltip components** (`CustomMonthlyTooltip`, `CustomRolloverTooltip`, `CustomPieTooltip`) into `components/analytics/Tooltips.tsx`, restyled to `bg-paper border border-ink p-3 text-xs`.
- [ ] **Step 2: Remove the page's own navbar, theme toggle, export buttons and `<Footer />`.** The shell provides the masthead, and Settings provides export. Remove the page's own auth redirect `useEffect` (lines 310-314) and the `!user` branch, since AppShell handles both. Keep the `initialLoading || loading` skeleton, now `ScreenSkeleton`.
- [ ] **Step 3: `Kpis`**
- The same six figures as today: total spent, months recorded, average a month, entries, average entry, and largest single expense with its description.
- Layout: a 2-column grid on phone and 3 on desktop. Each cell is a `label` with a `figure text-3xl` value. Cells are split by 1px `border-rule` lines, not boxes.
- [ ] **Step 4: `Charts`**
- Chip tabs: "By month", "Categories", "Paid with", "Rollover". The same four views and data as today.
- Same chart styling rules as Task 6 Step 9.
- Bars `fill="var(--ink)"`. The highlighted (current) month bar is `var(--accent)`.
- [ ] **Step 5: `MonthLedger`** — Section "Month by month". One ruled row per month: title, spent, and budget/salary where present. A tap calls `handleJumpToMonth(month)`, which already switches the month and goes to Today.
- [ ] **Step 6: `TransactionsTable`**
- Section "Every entry".
- Search input plus month, category and method filters. Use native `<select>`s styled with `inputClass` (they're already dropdowns today).
- The sort toggle is a text button "Newest first" / "Oldest first" / "Largest first" / "Smallest first", driven by the existing `sortField`/`sortAsc`.
- **Phone:** ruled rows as in Search.
- **Desktop (`md:`):** a real `<table>` with columns Date, Description, Category, Method, Amount (right-aligned, `tabular-nums`). Header in `label` style, 2px rule under the header, 1px rules between rows.
- [ ] **Step 7: Verify** — `npm run check && npm run build`. Manual: every chart view renders in both themes; the filters and sort work; tapping a month opens Today on that month; the totals match the pre-change page.
- [ ] **Step 8: Commit**

```bash
git add -A app components
git commit -m "feat(analytics): restyle analytics in Broadsheet style"
```

---

### Task 8: Login, landing, footer, toasts

**Files:**

- Rewrite JSX of: `app/auth/page.tsx` (keep `generateSecurePassword`, state, `handleSubmit`, redirect effect), `components/LandingPage.tsx`, `components/Footer.tsx`, the toast list render in `context/ToastContext.tsx` (render only; the API stays the same)
- Replace: `public/dashboard-preview.png` (in Task 9, from a screenshot of the new Today)

- [ ] **Step 1: Login (`/auth`)**
- A single column, `max-w-sm`, centred.
- Masthead wordmark, then `kicker` "Sign in" or "Create account".
- Fields: name (register only), email, and password with a show/hide icon button (`aria-label`) and a "Suggest a password" text button that opens the existing length panel, restyled as a `Chip` row with 12 / 14 / 16 / 20 and a "Use it" button.
- Errors appear as `text-accent text-sm` under the form with `role="alert"`.
- Submit `Button` full width. A switch link: "New here? Create an account" / "Have an account? Sign in".
- A theme `Chip` top-right. A "‹ Home" link to `/`.
- [ ] **Step 2: Landing (`LandingPage`)** — a Broadsheet "front page" with the same sections in the same order (spec: same content):
- A masthead with the wordmark, the date line `formatted today · Personal finance`, and the buttons "Sign in" (text) and "Start free" (solid), both going to `/auth`.
- Hero:
  - A big serif headline (≈ `text-5xl` phone / `text-7xl` desktop) with the copy kept from the current `<h1>`.
  - An italic serif sub-line from the current subtitle.
  - Two buttons.
  - The value checklist as a ruled list.
- The product image `dashboard-preview.png` in a 2px ink frame (no window chrome).
- The three "pillars" become newspaper columns: `md:grid-cols-3`, each with a `kicker`, a serif `h2` and body text kept from the current copy, separated by 1px vertical rules on desktop.
- The closing call to action: a 2px-ruled band with the serif headline and the "Start free" button.
- `<Footer />`.
- No gradients, glows, mask images or blurred blobs.
- [ ] **Step 3: Footer** — a 2px rule on top. Left: the wordmark and "MIT licence". Right: the existing links (GitHub, etc., unchanged URLs). Drop the giant masked typography.
- [ ] **Step 4: Toasts**
- A fixed stack at the bottom-centre on phone (above the tab bar: `bottom-[calc(5.5rem+env(safe-area-inset-bottom))]`) and the bottom-right on desktop.
- Each toast is `bg-ink text-paper px-4 py-3 text-sm`, title in semibold and description in `opacity-80`. The error type adds a left `border-l-4 border-accent`.
- `role="status"` (`role="alert"` for error). Close button with `aria-label="Dismiss"`. No icons needed.
- [ ] **Step 5: Verify** — `npm run check && npm run build`. Manual: logged-out `/` shows the landing at 390px and 1440px in both themes; sign in and register work; a wrong password shows the error; the password suggestion fills the field; toasts appear above the tab bar.
- [ ] **Step 6: Commit**

```bash
git add -A app components context/ToastContext.tsx
git commit -m "feat(ui): restyle login, landing, footer and toasts"
```

`ToastContext`'s exported API (`useToast`, `toast.success/error/info/warning`) must stay identical; only its rendered markup changes.

---

### Task 9: Clean-up and full verification

**Files:**

- Modify: `app/globals.css` (remove old classes)
- Delete: `components/TransactionHistoryModal.tsx`, `components/AddCategoryModal.tsx`, `components/CategoryCard.tsx`
- Replace: `public/dashboard-preview.png`
- Scratchpad only (never committed): `verify.mjs`, `cleanup-test-user.mjs`

- [ ] **Step 1: Remove dead code and old styles**

```bash
git rm components/TransactionHistoryModal.tsx components/AddCategoryModal.tsx components/CategoryCard.tsx
```

In `app/globals.css`, keep the cursor rules (Tailwind 4 removed `cursor: pointer` on buttons), the scrollbar rules and `no-scrollbar`. Delete:

- the `html, body` colour transition
- `.bg-ambient-mesh`
- the whole `@layer utilities { .glass-* .btn-* }` block
- the old `@layer base` block (read it first; move anything still needed into the new base styles)

Then:

```bash
rg -n "glass-|bg-ambient|btn-primary|btn-secondary|btn-glow|animate-in|zoom-in|slate-|indigo-|purple-|emerald-|rose-|rounded-(2xl|3xl|xl)|shadow-|backdrop-blur" app components context
```

Expected: no matches, except category or chart colours that come from data.

- [ ] **Step 2: Static checks**

Run: `npm run check && npm run build`
Expected: pass. Record the output.

- [ ] **Step 3: Set up Playwright in the scratchpad** (not in the project)

```bash
cd "$SCRATCHPAD" && npm init -y >/dev/null && npm i playwright@1.58.0 && npx playwright install chromium
```

- [ ] **Step 4: Create the throwaway account and seed data** — `npm run dev` in the project. Then `verify.mjs` (run with `node verify.mjs` from the scratchpad):
  - Registers `expensi-redesign-test+<timestamp>@example.com` with a random password through `POST /api/auth/register`, then seeds over the API with the returned cookie:
    - budgets for last month and this month
    - salary
    - 3 categories, one with a limit that will be exceeded
    - about 12 expenses across both months, including one recurring
    - one 6-month EMI
  - Walks every flow from the spec in the browser at 390×844 and 1440×900, in light and dark, saving screenshots to `$SCRATCHPAD/shots/<flow>-<width>-<theme>.png`:
    - log in
    - add an expense
    - split as EMI
    - delete one instalment, then the whole plan
    - move an entry
    - merge categories
    - switch month
    - set salary and budget
    - search, then open a result
    - export: assert a download happens for all three exports
    - sign out
  - After each mutating step, asserts the visible total changes by the expected amount.
  - Fails loudly on any console error or failed network request.
- [ ] **Step 5: Review every screenshot** (Read each PNG). Check against Global Constraints:
  - no overflow at 390px
  - nothing hidden under the tab bar or "+"
  - over-limit shown in words
  - both themes readable

Fix and re-run until clean.

- [ ] **Step 6: Replace `public/dashboard-preview.png`** with a 1440×900 light-mode screenshot of Today from the seeded test account. It contains only seeded, made-up data.
- [ ] **Step 7: Delete the throwaway account** — run from the project root as `node --env-file=.env.local "$SCRATCHPAD/cleanup-test-user.mjs" <email>`. `--env-file` loads `MONGODB_URI` without printing it. The script lives in the scratchpad, so it loads the project's `mongoose` through `createRequire` (a plain `import` would resolve from the scratchpad folder and fail):

```js
import { createRequire } from 'node:module';

const mongoose = createRequire(`${process.cwd()}/`)('mongoose');

const email = process.argv[2];
if (!/^expensi-redesign-test\+\d+@example\.com$/.test(email ?? '')) {
  throw new Error('Refusing: not a throwaway test email');
}
await mongoose.connect(process.env.MONGODB_URI);
const db = mongoose.connection.db;
const user = await db.collection('users').findOne({ email });
if (!user) throw new Error('Test user not found');
const q = { userId: user._id };
const res = {
  expenses: (await db.collection('expenses').deleteMany(q)).deletedCount,
  categories: (await db.collection('categories').deleteMany(q)).deletedCount,
  budgets: (await db.collection('budgets').deleteMany(q)).deletedCount,
  users: (await db.collection('users').deleteOne({ _id: user._id })).deletedCount,
};
console.log(res);
await mongoose.disconnect();
```

Expected: the output shows `users: 1`, and only that user's documents were deleted.

- [ ] **Step 8: Commit**

```bash
git add -A app components public/dashboard-preview.png
git commit -m "chore: remove old styles and unused components, refresh preview"
```

- [ ] **Step 9: Final review** — run `superpowers:requesting-code-review` on the branch diff against `dev`, then fix what it finds.
