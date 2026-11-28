# Broadsheet redesign — design

Date: 2026-11-28
Status: approved in brainstorming, awaiting spec review

## Goal

Replace Expensi's current look (gradient blobs, frosted glass, Inter) with a bold
editorial "Broadsheet" style, and restructure the phone experience around bottom
tabs instead of pop-up windows. Every existing feature stays.

## Decisions

| Topic       | Decision                                                                   |
| ----------- | -------------------------------------------------------------------------- |
| Direction   | Bold editorial, "Broadsheet": newspaper serif, cream paper, one red accent |
| Theme       | Light and dark both kept; light is designed first, dark matches it         |
| Device      | Phone first; desktop expands the phone layout                              |
| Layout      | Free to restructure; pop-ups become screens or bottom sheets               |
| Navigation  | Bottom tabs (Today, Categories, Analytics, Search) + round "+" button      |
| Build route | Shared style kit first, then rebuild each screen with it                   |

Rejected: restyling inside the existing files (keeps the pop-up structure), and
adding a component library (new packages and a generic default look).

## Screens

A **bottom sheet** is a panel that slides up from the bottom of the screen.

| Screen         | Route                     | Contents                                                                                                                                                                              |
| -------------- | ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Today          | `/`                       | Masthead with month picker; amount spent; "left per day" line; budget bar; salary and saved %; rollover note; EMIs and recurring bills; "Where it went" category list; latest entries |
| Categories     | `/categories`             | All categories for the month with limit bars; "New category"                                                                                                                          |
| Category       | `/categories/[id]`        | Category header with limit and health; its entries; edit, delete; move entries; merge into another category                                                                           |
| Analytics      | `/analytics`              | Same content as today (trajectory, category mix, payment methods, ledger), restyled                                                                                                   |
| Search         | `/search`                 | Full-screen search across all months with category and payment filters; ⌘K / Ctrl+K opens it on desktop                                                                               |
| Add expense    | sheet                     | Opened by "+" on every tab. Amount first (numeric keypad), category chips, payment chips, note, date (defaults to today), "Split as EMI"                                              |
| Small tasks    | sheets                    | Month picker, salary, budget edit, rollover breakdown, EMI conversion, delete confirmations (single entry or whole EMI series)                                                        |
| Settings       | sheet                     | Opened from the masthead: export (month CSV, all-time CSV, JSON backup), theme toggle, sign out                                                                                       |
| Landing, login | `/` (logged out), `/auth` | Restyled as a Broadsheet "front page"; same content and flows                                                                                                                         |

- Logged-out visitors on `/` still see the landing page; logged-in users see Today.
- The bottom tabs and "+" show only when logged in.
- **Desktop (≥1024px):** the bottom tabs become a left rail; Today uses two columns
  (numbers left, categories and latest entries right). Sheets become centred panels.
- **Moving and merging:** phones get "Move to…" on an entry and "Merge into…" on a
  category, each opening a sheet listing target categories. Desktop also keeps the
  existing drag-and-drop.
- **Category colours** stay, shown only as an 8px square next to the name.
- **Today also keeps the month charts** (daily spend, category mix, payment
  methods) that sit at the bottom of the dashboard now, restyled.
- **Today also keeps the pace details:** burn rate per day, "on track" / "runs out
  on <date>" status, days left, and the all-time total with a link to Analytics.
- **Category editing:** the store already supports renaming a category and changing
  its limit and colour, but no screen offers it today. The Category screen adds an
  "Edit" sheet for it.
- **Unused files deleted:** `TransactionHistoryModal.tsx`, `AddCategoryModal.tsx`,
  `CategoryCard.tsx` (none are imported anywhere), plus every pop-up replaced above.

### Fixes made along the way

- The dashboard's "all-time CSV" and "JSON backup" currently export only the
  selected month. The settings sheet exports all months, matching Analytics.
- The add-expense date defaults to today in the phone's own time zone. Today it
  uses UTC, so between midnight and 5:30 am in India it picks yesterday.

### Out of scope

- App icons and `logo.svg` (indigo gradient) stay as they are; the masthead uses a
  text wordmark. A Broadsheet icon set can follow separately.
- Default theme stays dark for first-time visitors (current behaviour); the saved
  choice is respected.
- Store actions still swallow server errors (existing behaviour); not changed here.

## Style kit

### Colour

| Token  | Light     | Dark      | Use                                            |
| ------ | --------- | --------- | ---------------------------------------------- |
| paper  | `#F2EDE3` | `#15130F` | Page and sheet background                      |
| ink    | `#141210` | `#EDE6D8` | Text, heavy rules, filled bars, primary button |
| muted  | `#6B645A` | `#9A9183` | Secondary text, labels                         |
| rule   | `#CFC6B5` | `#34302A` | Thin row dividers                              |
| track  | `#DDD5C6` | `#2A2620` | Empty part of progress bars                    |
| accent | `#C2361F` | `#E2573F` | Section kickers, active state, over-limit      |

Over-limit always shows text ("Over by ₹1,140") as well as red, so meaning never
depends on colour alone. Measured contrast against paper: ink 16.0 / 14.9, muted
5.0 / 6.0, accent 4.7 / 5.0 (light / dark) — all pass WCAG AA (4.5).

### Type

- **Instrument Serif:** masthead, headings, headline amounts.
- **Instrument Sans:** body, labels, buttons, list amounts (tabular figures so
  columns align).
- Both load through `next/font/google`. Inter is removed.
- Labels: 10–11px, uppercase, wide letter spacing.

### Shape and motion

- 1px `rule` lines between rows; 2px `ink` lines above sections and the masthead.
- Square corners everywhere except the round "+" button. No shadows, no glass, no
  background gradients.
- Sheets slide in over ~200ms with no bounce. `prefers-reduced-motion` disables it.
- Tap targets at least 44px. Visible keyboard focus (2px ink outline).

### Charts

Recharts stays. Ink lines and bars, faint `rule` grid, red only for highlights
(current month, over-limit). No gradient fills.

### Shared parts

Built once and reused by every screen: button (solid ink, outline, text), text and
amount inputs, chip, bottom sheet, ruled list row, big number, progress bar,
section heading, masthead, tab bar, toast, loading placeholder, empty state.

## What does not change

- Server endpoints (`app/api/*`), database models (`models/`), `lib/`.
- `context/StoreContext.tsx`: data loading, the month cache, and every action
  (`addExpense`, `createEmiSchedule`, `deleteExpense` with series, `editCategory`,
  `setSalary`, `setMonthlyBudget`, etc.). New screens call the same functions.
- Selected month and theme already live in the store, so they carry across tabs.
- PWA manifest and install behaviour.

## Order of work

1. Style kit: tokens in `app/globals.css`, fonts in `app/layout.tsx`, shared parts.
2. App shell: masthead, tab bar / desktop rail, "+" button, add-expense sheet.
3. Today screen.
4. Categories and Category screens (including move and merge).
5. Search screen and the small-task sheets.
6. Analytics page and charts.
7. Login and landing page.
8. Remove old styles, unused components and the old pop-ups.

## Verification

- Every step: `npm run check` (types, lint, format) and `npm run build`.
- Browser checks with Playwright at 390px and 1440px, light and dark, with
  screenshots reviewed.
- Flows walked end to end: log in, add expense, split as EMI, delete one EMI entry
  and a whole series, move an entry, merge categories, switch month, set salary
  and budget, search, export.
- Testing uses a separate throwaway account in the database from `.env.local`,
  deleted afterwards. The owner's account and data are never touched.
