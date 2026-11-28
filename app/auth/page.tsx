'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useStore } from '@/context/StoreContext';
import { Eye, EyeOff } from 'lucide-react';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import { Label, inputClass } from '@/components/ui/Field';

function generateSecurePassword(length = 14): string {
  const finalLen = Math.max(8, length);
  const lowercase = 'abcdefghjkmnpqrstuvwxyz';
  const uppercase = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const numbers = '23456789';
  const symbols = '!@#$%^&*';
  const all = lowercase + uppercase + numbers + symbols;

  const cryptoObj = window.crypto;
  const getRandomChar = (chars: string) => {
    const arr = new Uint32Array(1);
    cryptoObj.getRandomValues(arr);
    return chars[arr[0] % chars.length];
  };

  const chars = [
    getRandomChar(uppercase),
    getRandomChar(lowercase),
    getRandomChar(numbers),
    getRandomChar(symbols),
  ];

  for (let i = 4; i < finalLen; i++) {
    chars.push(getRandomChar(all));
  }

  // Cryptographic shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const arr = new Uint32Array(1);
    cryptoObj.getRandomValues(arr);
    const j = arr[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

export default function AuthPage() {
  const router = useRouter();
  const { user, authLoading, login, register, theme, toggleTheme } = useStore();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Generator panel state
  const [showGenPanel, setShowGenPanel] = useState(false);
  const [genLength, setGenLength] = useState(14);

  // If already authenticated, redirect to home
  useEffect(() => {
    if (!authLoading && user) {
      router.replace('/');
    }
  }, [user, authLoading, router]);

  const handleGeneratePassword = (len?: number) => {
    const targetLength = Math.max(8, len ?? genLength);
    const newPassword = generateSecurePassword(targetLength);
    setPassword(newPassword);
    setShowPassword(false); // keep hidden after generation
    setError(null);
    setShowGenPanel(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (isLogin) {
      const res = await login(email, password);
      if (res.success) {
        router.replace('/');
      } else {
        setError(res.error || 'Invalid credentials');
      }
    } else {
      const res = await register(email, password, name);
      if (res.success) {
        router.replace('/');
      } else {
        setError(res.error || 'Registration failed');
      }
    }

    setSubmitting(false);
  };

  if (authLoading) {
    return (
      <div className="grid min-h-dvh place-items-center" aria-busy="true">
        <p className="label">Loading…</p>
      </div>
    );
  }

  const switchMode = (login: boolean) => {
    setIsLogin(login);
    setShowGenPanel(false);
    setError(null);
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-5 lg:px-10">
      <header className="flex items-center justify-between gap-3 pt-5">
        <Link href="/" className="label hover:text-ink inline-flex min-h-11 items-center">
          ‹ Home
        </Link>
        <Chip
          selected={false}
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </Chip>
      </header>

      <main className="grid flex-1 content-start gap-12 pt-12 pb-10 lg:grid-cols-[1fr_26rem] lg:content-center lg:gap-20 lg:pt-10">
        <div className="lg:self-center">
          <Link
            href="/"
            className="font-serif text-[56px] leading-none tracking-[-0.02em] sm:text-[80px]"
          >
            Expensi
          </Link>
          <div className="border-ink mt-3 border-t-4 border-double" />
          <p className="text-muted mt-6 hidden max-w-md font-serif text-2xl leading-snug italic lg:block">
            Know what you can spend today. A plain ledger for your monthly budget, kept in records
            you own.
          </p>
        </div>

        <div>
          <div
            role="tablist"
            aria-label="Account"
            className="border-ink grid grid-cols-2 border-b-2"
          >
            {[
              { login: true, label: 'Sign in' },
              { login: false, label: 'Create account' },
            ].map((t) => (
              <button
                key={t.label}
                type="button"
                role="tab"
                aria-selected={isLogin === t.login}
                onClick={() => switchMode(t.login)}
                className={`min-h-11 pb-1 text-left font-serif text-2xl ${
                  isLogin === t.login
                    ? 'text-ink shadow-[inset_0_-3px_0_var(--accent)]'
                    : 'text-muted hover:text-ink'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <p className="text-muted mt-4 text-sm">
            {isLogin
              ? 'Welcome back. Sign in to see this month.'
              : 'Free, private, and yours. Takes a minute.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {!isLogin && (
              <div>
                <Label htmlFor="auth-name">Your name</Label>
                <input
                  id="auth-name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Optional"
                  className={inputClass}
                />
              </div>
            )}
            <div>
              <Label htmlFor="auth-email">Email</Label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                required
                autoFocus={isLogin}
                className={inputClass}
              />
            </div>
            <div>
              <Label htmlFor="auth-password">Password</Label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isLogin ? '' : 'At least 6 characters'}
                  required
                  minLength={6}
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="text-muted hover:text-ink absolute top-0 right-0 grid size-11 place-items-center"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {!isLogin &&
                (showGenPanel ? (
                  <div className="border-rule mt-3 border p-3">
                    <p className="label">Suggest a password · length</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {[12, 14, 16, 20, 24].map((len) => (
                        <Chip
                          key={len}
                          selected={genLength === len}
                          onClick={() => {
                            setGenLength(len);
                            handleGeneratePassword(len);
                          }}
                        >
                          {len}
                        </Chip>
                      ))}
                    </div>
                    <p className="text-muted mt-2 text-xs">
                      Picking a length fills in a random password. Press the eye to see it, and save
                      it in your password manager.
                    </p>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowGenPanel(true)}
                    className="mt-2 min-h-11 text-sm underline underline-offset-4"
                  >
                    Suggest a strong password
                  </button>
                ))}
            </div>

            {error && (
              <p role="alert" className="text-accent text-sm font-semibold">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'One moment…' : isLogin ? 'Sign in' : 'Create account'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
}
