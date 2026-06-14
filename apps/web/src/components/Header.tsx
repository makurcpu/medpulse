'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button } from '@medpulse/ui';
import { useAuth } from '@/lib/auth/AuthProvider';

export function Header({ locale }: { locale: string }) {
  const t = useTranslations();
  const { user, signOut, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = React.useState(false);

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
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href={`/${locale}`} className="flex items-center gap-2">
            <span className="text-2xl">💓</span>
            <span className="text-xl font-bold text-red-600">MedPulse</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-gray-700 hover:text-red-600 font-medium transition"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href={switchLocalePath}
              className="text-sm font-medium text-gray-600 hover:text-red-600 border border-gray-300 rounded px-2 py-1"
              aria-label="Switch language"
            >
              {otherLocale === 'sw' ? '🇰🇪 SW' : '🇬🇧 EN'}
            </Link>

            {!loading && user ? (
              <div className="hidden md:flex items-center gap-3">
                <span className="text-sm text-gray-500 max-w-[140px] truncate">
                  {user.email}
                </span>
                <Button variant="ghost" size="sm" onClick={handleSignOut}>
                  {t('auth.sign_out')}
                </Button>
              </div>
            ) : (
              !loading && (
                <div className="hidden md:flex items-center gap-2">
                  <Link href={`/${locale}/login`}>
                    <Button variant="ghost" size="sm">
                      {t('auth.sign_in')}
                    </Button>
                  </Link>
                  <Link href={`/${locale}/signup`}>
                    <Button variant="primary" size="sm">
                      {t('auth.sign_up')}
                    </Button>
                  </Link>
                </div>
              )
            )}

            <button
              className="md:hidden text-2xl text-gray-700"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Menu"
            >
              ☰
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden py-3 border-t border-gray-100 space-y-2">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="block py-2 text-gray-700 hover:text-red-600 font-medium"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-gray-100">
              {!loading && user ? (
                <button
                  className="block w-full text-left py-2 text-gray-700 hover:text-red-600 font-medium"
                  onClick={handleSignOut}
                >
                  {t('auth.sign_out')} ({user.email})
                </button>
              ) : (
                <div className="flex gap-2 pt-2">
                  <Link href={`/${locale}/login`} className="flex-1" onClick={() => setMenuOpen(false)}>
                    <Button variant="ghost" size="sm" fullWidth>
                      {t('auth.sign_in')}
                    </Button>
                  </Link>
                  <Link href={`/${locale}/signup`} className="flex-1" onClick={() => setMenuOpen(false)}>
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
  );
}
