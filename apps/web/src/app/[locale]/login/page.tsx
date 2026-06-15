'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, Card, Input } from '@medpulse/ui';
import { useAuth } from '@/lib/auth/AuthProvider';
import { isAuthConfigured } from '@/lib/supabase/client';
import { PulseLogo } from '@/components/Header';

export default function LoginPage({ params: { locale } }: { params: { locale: string } }) {
  const t = useTranslations();
  const router = useRouter();
  const { signIn, user } = useAuth();
  const sw = locale === 'sw';
  const authReady = isAuthConfigured();

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  const getNext = React.useCallback(() => {
    if (typeof window === 'undefined') return `/${locale}/facilities`;
    const params = new URLSearchParams(window.location.search);
    return params.get('next') || `/${locale}/facilities`;
  }, [locale]);

  React.useEffect(() => {
    if (user) router.replace(getNext());
  }, [user, router, getNext]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const { error } = await signIn(email.trim(), password);
    setSubmitting(false);
    if (error) {
      setError(error);
      return;
    }
    router.replace(getNext());
  };

  return (
    <div className="relative flex min-h-[calc(100vh-6rem)] items-center justify-center overflow-hidden bg-gradient-to-br from-brand-800 to-brand-950 px-4 py-14">
      <div className="absolute inset-0 bg-hero-mesh" />
      <div className="absolute inset-0 medical-cross-pattern opacity-30" />
      <div className="absolute -left-20 top-10 h-72 w-72 animate-blob rounded-full bg-brand-400/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <div className="mb-3 flex justify-center">
            <PulseLogo className="h-14 w-14" />
          </div>
          <h1 className="font-heading text-3xl font-extrabold">{t('auth.login_title')}</h1>
          <p className="mt-1 text-brand-50/80">{t('auth.login_subtitle')}</p>
        </div>

        <Card padding="lg" className="!rounded-3xl !border-white/40 !shadow-glow">
          {!authReady && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              ℹ️{' '}
              {sw
                ? 'Akaunti bado hazijawashwa kwenye seva hii. Unaweza kutumia kutafuta vituo na msaidizi wa afya bila kuingia.'
                : 'Accounts are not enabled on this server yet. You can still use facility search and the health assistant without signing in.'}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={t('auth.email')}
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jina@mfano.com"
            />
            <Input
              label={t('auth.password')}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth loading={submitting} disabled={!authReady}>
              {t('auth.sign_in')}
            </Button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href={`/${locale}/facilities`}
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              {sw ? '← Endelea bila kuingia' : '← Continue without signing in'}
            </Link>
          </div>

          <p className="mt-4 text-center text-sm text-ink/60">
            {t('auth.no_account')}{' '}
            <Link href={`/${locale}/signup`} className="font-semibold text-brand-700 hover:underline">
              {t('auth.sign_up')}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
