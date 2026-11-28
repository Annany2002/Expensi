'use client';

import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import Footer from '@/components/Footer';
import Chip from '@/components/ui/Chip';

const linkButton =
  'inline-flex min-h-11 items-center justify-center px-5 text-xs font-semibold tracking-[0.08em] uppercase';

function Specimen() {
  const { formatINR } = useStore();
  const rows = [
    { name: 'Rent', spent: 12000, limit: 12000, color: '#3b82f6' },
    { name: 'Food', spent: 7140, limit: 6000, color: '#f59e0b' },
    { name: 'Travel', spent: 2900, limit: 5000, color: '#10b981' },
  ];
  return (
    <figure>
      <div className="border-ink border-2 p-5 sm:p-7" aria-hidden="true">
        <div className="border-ink flex items-end justify-between border-b-4 border-double pb-1">
          <span className="font-serif text-2xl leading-none">Expensi</span>
          <span className="text-[10px] font-semibold tracking-[0.1em] uppercase">Sep 2026</span>
        </div>
        <p className="kicker mt-5">This month</p>
        <p className="figure mt-1 text-6xl tabular-nums">{formatINR(22040)}</p>
        <p className="text-muted mt-2 font-serif text-lg italic">
          {formatINR(3903)} left · {formatINR(354)} a day
        </p>
        <div className="bg-track mt-4 h-1.5">
          <div className="bg-ink h-full" style={{ width: '85%' }} />
        </div>
        <p className="border-ink mt-6 border-t-2 pt-1 font-serif text-xl">Where it went</p>
        {rows.map((r) => {
          const over = r.spent > r.limit;
          return (
            <div key={r.name} className="border-rule border-b py-2.5 text-sm">
              <div className="flex justify-between tabular-nums">
                <span className="flex items-center gap-2">
                  <span className="inline-block size-2" style={{ backgroundColor: r.color }} />
                  {r.name}
                </span>
                <span>
                  {formatINR(r.spent)} <span className="text-muted">/ {formatINR(r.limit)}</span>
                </span>
              </div>
              <div className="bg-track mt-1.5 h-1">
                <div
                  className={`h-full ${over ? 'bg-accent' : 'bg-ink'}`}
                  style={{ width: `${Math.min(100, (r.spent / r.limit) * 100)}%` }}
                />
              </div>
              {over && (
                <p className="text-accent mt-1 text-xs font-semibold">
                  Over by {formatINR(r.spent - r.limit)}
                </p>
              )}
            </div>
          );
        })}
      </div>
      <figcaption className="text-muted mt-2 text-sm italic">
        Fig. 1 — The Today page, with sample numbers.
      </figcaption>
    </figure>
  );
}

export default function LandingPage() {
  const { theme, toggleTheme, formatINR } = useStore();
  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const columns = [
    {
      kicker: 'Daily pace',
      title: 'Never run dry before the month ends.',
      body: 'A budget is a fixed number. Expensi turns it into a figure for today: what is left, split across the days that are left. When you spend faster than that, it tells you the date the money runs out.',
      aside: 'Safe to spend a day = money left ÷ days left',
    },
    {
      kicker: 'Rollover',
      title: 'A careful month pays into the next.',
      body: `Spend less than your budget in August, and the difference is added to September. A ${formatINR(25000)} budget with ${formatINR(943)} unspent becomes ${formatINR(25943)}. You can pause this any time.`,
      aside: 'EMIs split a big purchase across 3 to 24 months.',
    },
    {
      kicker: 'Your records',
      title: 'Your money, your file.',
      body: 'No ads, no trackers, no analytics scripts. Move an entry to another category or merge two categories in a tap. Export one month or everything as CSV, or take a full JSON backup.',
      aside: 'Free and open source under the MIT licence.',
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-5 lg:px-10">
      <header className="pt-5">
        <div className="flex items-center justify-between gap-3">
          <span className="label hidden sm:inline">{today}</span>
          <div className="ml-auto flex items-center gap-2">
            <Chip
              selected={false}
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </Chip>
            <Link href="/auth" className={`${linkButton} hover:underline hover:underline-offset-4`}>
              Sign in
            </Link>
          </div>
        </div>
        <div className="border-ink mt-4 border-y-4 border-double py-3 text-center">
          <p className="font-serif text-[64px] leading-none tracking-[-0.02em] sm:text-[104px]">
            Expensi
          </p>
        </div>
        <p className="label mt-2 flex justify-between gap-4">
          <span>Personal finance</span>
          <span>Free · Open source</span>
        </p>
      </header>

      <main>
        <section className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <p className="kicker">A ledger for the month</p>
            <h1 className="figure mt-3 text-[52px] sm:text-[76px] lg:text-[88px]">
              Know what you can spend today.
            </h1>
            <p className="text-muted mt-6 max-w-xl font-serif text-xl leading-snug italic sm:text-2xl">
              Set a monthly budget. Expensi works out a safe amount for each day, carries unspent
              money into next month, and keeps every rupee in records you own.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/auth" className={`${linkButton} bg-ink text-paper hover:opacity-90`}>
                Start free
              </Link>
              <a
                href="#how"
                className={`${linkButton} border-ink hover:bg-ink hover:text-paper border`}
              >
                How it works
              </a>
            </div>
            <ul className="border-rule mt-10 border-t text-sm">
              {[
                'Private by design: your own account, no trackers',
                'Unspent budget rolls into next month',
                'One-tap CSV and JSON export',
              ].map((item) => (
                <li key={item} className="row">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <Specimen />
        </section>

        <section id="how" className="border-ink mt-24 scroll-mt-8 border-t-2 pt-3">
          <h2 className="font-serif text-3xl">How it works</h2>
          <div className="mt-6 grid gap-10 md:grid-cols-3 md:gap-0">
            {columns.map((c, i) => (
              <article
                key={c.kicker}
                className={`md:px-6 ${i === 0 ? 'md:pl-0' : 'md:border-rule md:border-l'} ${
                  i === columns.length - 1 ? 'md:pr-0' : ''
                }`}
              >
                <p className="kicker">{c.kicker}</p>
                <h3 className="mt-2 font-serif text-3xl leading-tight">{c.title}</h3>
                <p className="mt-3 leading-relaxed">{c.body}</p>
                <p className="border-rule text-muted mt-4 border-t pt-2 text-sm italic">
                  {c.aside}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-ink mt-24 border-y-2 py-12 text-center">
          <h2 className="figure text-5xl sm:text-6xl">Start this month’s ledger.</h2>
          <p className="text-muted mt-4">
            No subscription, no ads. Just your money, in plain view.
          </p>
          <Link href="/auth" className={`${linkButton} bg-ink text-paper mt-8 hover:opacity-90`}>
            Create a free account
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
