'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@medpulse/ui';
import { useAuth } from '@/lib/auth/AuthProvider';

export function PulseLogo({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-soft ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <path
          d="M2 12h4l2-5 3 10 2-7 2 3h7"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Header({ locale }: { locale: string }) {
  const t = useTranslations();
  const { user, signOut, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const otherLocale = locale === 'sw' ? 'en' : 'sw';
  const switchLocalePath = pathname.replace(`/${locale}`, `/${otherLocale}`);

  const navLinks = [
    { href: `/${locale}/facilities`, label: t('nav.facilities') },
    { href: `/${locale}/assistant`, label: t('nav.assistant') },
  ];

  const handleSignOut = async () => {
    await signOut();
    router.push(`/${locale}`);
  };

  return (
    <div className="sticky top-0 z-50">
      {/* Emergency top bar */}
      <div className="bg-gradient-to-r from-red-700 via-red-600 to-rose-600 text-white">
        <div className="container mx-auto flex items-center justify-between gap-2 px-4 py-1.5 text-xs sm:text-sm">
          <span className="flex items-center gap-2 font-medium">
            <span className="hidden sm:inline">
              {locale === 'sw' ? 'Dharura ya kimatibabu?' : 'Medical emergency?'}
            </span>
            <span className="sm:hidden">{locale === 'sw' ? 'Dharura?' : 'Emergency?'}</span>
          </span>
          <div className="flex items-center gap-3 font-semibold">
            <a href="tel:999" className="flex items-center gap-1 hover:underline">
              <span className="inline-block h-2 w-2 animate-pulse-soft rounded-full bg-white" />
              {locale === 'sw' ? 'Piga 999' : 'Call 999'}
            </a>
            <span className="opacity-40">|</span>
            <a href="tel:112" className="hover:underline">
              112
            </a>
          </div>
        </div>
      </div>

      {/* Main nav */}
      <header
        className={`transition-all duration-300 ${
          scrolled
            ? 'bg-white/85 shadow-soft backdrop-blur-xl'
            : 'bg-white/60 backdrop-blur-md'
        } border-b border-brand-100`}
      >
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link href={`/${locale}`} className="group flex items-center gap-2.5">
              <PulseLogo />
              <span className="flex flex-col leading-none">
                <span className="font-heading text-xl font-extrabold tracking-tight text-ink">
                  Med<span className="text-brand-600">Pulse</span>
                </span>
                <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-brand-700/70">
                  Kenya
                </span>
              </span>
            </Link>

            <nav className="hidden items-center gap-8 md:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group relative text-sm font-semibold text-ink/80 transition hover:text-brand-700"
                >
                  {link.label}
                  <span className="absolute -bottom-1.5 left-0 h-0.5 w-0 rounded-full bg-gradient-to-r from-brand-500 to-brand-700 transition-all duration-300 group-hover:w-full" />
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <Link
                href={switchLocalePath}
                className="rounded-lg border border-brand-200 px-2.5 py-1.5 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
                aria-label="Switch language"
              >
                {otherLocale === 'sw' ? '🇰🇪 SW' : '🇬🇧 EN'}
              </Link>

              {!loading && user ? (
                <div className="hidden items-center gap-3 md:flex">
                  <span className="max-w-[140px] truncate text-sm text-ink/60">{user.email}</span>
                  <Button variant="ghost" size="sm" onClick={handleSignOut}>
                    {t('auth.sign_out')}
                  </Button>
                </div>
              ) : (
                !loading && (
                  <div className="hidden items-center gap-2 md:flex">
                    <Link href={`/${locale}/login`}>
                      <Button variant="ghost" size="sm">
                        {t('auth.sign_in')}
                      </Button>
                    </Link>
                    <Link
                      href={`/${locale}/signup`}
                      className="rounded-xl bg-gradient-to-r from-brand-500 to-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-glow"
                    >
                      {t('auth.sign_up')}
                    </Link>
                  </div>
                )
              )}

              <button
                className="text-2xl text-ink/80 md:hidden"
                onClick={() => setMenuOpen((v) => !v)}
                aria-label="Menu"
              >
                {menuOpen ? '✕' : '☰'}
              </button>
            </div>
          </div>

          {menuOpen && (
            <div className="space-y-2 border-t border-brand-100 py-3 md:hidden">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="block rounded-lg px-2 py-2 font-semibold text-ink/80 transition hover:bg-brand-50 hover:text-brand-700"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className="border-t border-brand-100 pt-2">
                {!loading && user ? (
                  <button
                    className="block w-full rounded-lg px-2 py-2 text-left font-semibold text-ink/80 hover:bg-brand-50 hover:text-brand-700"
                    onClick={handleSignOut}
                  >
                    {t('auth.sign_out')} ({user.email})
                  </button>
                ) : (
                  <div className="flex gap-2 pt-1">
                    <Link
                      href={`/${locale}/login`}
                      className="flex-1"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Button variant="ghost" size="sm" fullWidth>
                        {t('auth.sign_in')}
                      </Button>
                    </Link>
                    <Link
                      href={`/${locale}/signup`}
                      className="flex-1"
                      onClick={() => setMenuOpen(false)}
                    >
                      <Button variant="primary" size="sm" fullWidth>
                        {t('auth.sign_up')}
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
    </div>
  );
}
