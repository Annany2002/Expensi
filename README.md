<div align="center">
  <img src="public/logo.svg" alt="Expensi logo" width="96" height="96" />
  <h1>Expensi</h1>
  <p><strong>Know what you can spend today.</strong></p>

  <p>
    <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js" alt="Next.js 16" /></a>
    <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react" alt="React 19" /></a>
    <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript" alt="TypeScript 5" /></a>
    <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=flat-square&logo=tailwind-css" alt="Tailwind CSS 4" /></a>
    <a href="https://www.mongodb.com"><img src="https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat-square&logo=mongodb" alt="MongoDB" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-C2361F.svg?style=flat-square" alt="MIT License" /></a>
  </p>
</div>

---

<div align="center">
  <img src="public/dashboard-preview.png" alt="The Today screen" width="100%" />
</div>

---

Expensi is a monthly budget and expense tracker. You set a budget, log what you spend, and it tells you how much is safe to spend each day for the rest of the month.

It is styled like a printed newspaper: serif headlines, cream paper, ruled lines and one red accent. It has light and dark themes, works on phones first, and can be installed as an app.

## Features

### Today

- **This month at a glance:** what you have spent, what is left, and a safe amount to spend per day.
- **Pace:** for the current month, the date your money runs out at today's spending rate.
- **Income and savings:** a monthly salary (set once, or changed per month) and what you saved.
- **Where it went:** each category against its limit, with overspending shown in red.
- **Charts:** spending by day, by category and by payment method.

### Categories

- Create categories with a colour and an optional monthly limit.
- Open a category to see, search, edit and delete its entries.
- **Move** an entry to another category, by tapping or by dragging on desktop.
- **Merge** two categories into one.

### Expenses and EMIs

- Log an expense with a note, a date and how you paid: UPI, Card, Cash or NetBanking.
- Mark bills as recurring.
- **EMIs:** split a purchase into monthly instalments over 3, 6, 9, 12 or 24 months. An existing expense can be split over 3 to 12 months. Delete one instalment, or the whole plan.

### Budget rollover

- Money you don't spend in one month is added to the next month's budget. You can switch this off.

### Analytics

- All-time totals, month-by-month figures, spending by category and payment method, and a table of every entry you can filter.

### Search

- Search every month at once by note, amount, category or payment method. Press `Cmd+K` or `Ctrl+K` to open it.

### Your data

- Export one month or every month as CSV, or download a full JSON backup.
- Each account sees only its own data. There are no ads and no trackers.
- Months you have already opened show instantly, because they are kept in the browser for the session.

---

## Tech stack

| Part          | Technology                                                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router, Route Handlers)                                                                            |
| **UI**        | [React 19](https://react.dev/), [TypeScript 5](https://www.typescriptlang.org/)                                                           |
| **Styling**   | [Tailwind CSS 4](https://tailwindcss.com/), Instrument Serif and Instrument Sans, light and dark                                          |
| **Database**  | [MongoDB Atlas](https://www.mongodb.com/) via [Mongoose](https://mongoosejs.com/)                                                         |
| **Sign-in**   | Session cookies signed with [jose](https://github.com/panva/jose), passwords hashed with [bcryptjs](https://github.com/dcodeIO/bcrypt.js) |
| **Charts**    | [Recharts](https://recharts.org/)                                                                                                         |
| **Icons**     | [Lucide React](https://lucide.dev/)                                                                                                       |
| **Hosting**   | [Vercel](https://vercel.com/)                                                                                                             |

---

## Getting started

### 1. Clone the repository

```bash
git clone https://github.com/Annany2002/Expensi.git
cd Expensi
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set environment variables

Create a `.env.local` file in the root folder:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/expensi?retryWrites=true&w=majority
JWT_SECRET=your-secure-jwt-secret-key-min-32-chars
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Install on a phone

### iOS (Safari)

1. Open the site in **Safari**.
2. Tap the **Share** button.
3. Tap **"Add to Home Screen"**, then **Add**.

### Android (Chrome)

1. Open the site in **Chrome**.
2. Tap the **three-dot menu** in the top right.
3. Tap **"Install app"** (or **"Add to Home screen"**).

---

## Commands

| Command                | What it does                                              |
| ---------------------- | --------------------------------------------------------- |
| `npm run dev`          | Start the development server                              |
| `npm run build`        | Build for production                                      |
| `npm run start`        | Run the production build                                  |
| `npm test`             | Run the tests for the money calculations                  |
| `npm run check`        | Run the type check, lint, format check and tests together |
| `npm run typecheck`    | Check TypeScript types                                    |
| `npm run lint`         | Run ESLint (`lint:fix` fixes what it can)                 |
| `npm run format`       | Format the code with Prettier                             |
| `npm run format:check` | Check formatting without changing files                   |

---

## License

This project is licensed under the [MIT License](LICENSE) © 2026 [Annany Vishwakarma](https://github.com/Annany2002).
