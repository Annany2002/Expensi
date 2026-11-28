import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-ink mt-24 border-t-4 border-double pt-4">
      <div className="flex flex-wrap items-baseline justify-between gap-4 text-sm">
        <span className="text-muted">© {new Date().getFullYear()} Expensi · MIT licence</span>
        <nav aria-label="Footer" className="flex gap-6">
          <Link href="/auth" className="hover:underline hover:underline-offset-4">
            Sign in
          </Link>
          <a
            href="https://github.com/Annany2002"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline hover:underline-offset-4"
          >
            GitHub
          </a>
        </nav>
      </div>
      <p
        aria-hidden="true"
        className="mt-6 -mb-[0.18em] font-serif leading-[0.8] tracking-[-0.03em] select-none"
        style={{ fontSize: 'clamp(5rem, 22vw, 18rem)' }}
      >
        Expensi
      </p>
    </footer>
  );
}
