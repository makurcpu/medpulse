'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, Card, Input } from '@medpulse/ui';
import { useAuth } from '@/lib/auth/AuthProvider';
import { isAuthConfigured } from '@/lib/supabase/client';
import { PulseLogo } from '@/components/Header';

export default function SignupPage({ params: { locale } }: { params: { locale: string } }) {
  const t = useTranslations();
  const router = useRouter();
  const { signUp, user } = useAuth();
  const sw = locale === 'sw';
  const authReady = isAuthConfigured();

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirm, setConfirm] = React.useState('');
  const [error, setError] = React.useState<string | null>(null);
  const [info, setInfo] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (user) router.replace(`/${locale}/facilities`);
  }, [user, router, locale]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (password.length < 6) {
      setError(t('auth.password_too_short'));
      return;
    }
    if (password !== confirm) {
      setError(t('auth.passwords_mismatch'));
      return;
    }

    setSubmitting(true);
    const { error, needsConfirmation } = await signUp(email.trim(), password, fullName.trim());
    setSubmitting(false);

    if (error) {
      setError(error);
      return;
    }
    if (needsConfirmation) {
      setInfo(t('auth.confirm_email'));
      return;
    }
    router.replace(`/${locale}/facilities`);
  };

  return (
    <div className="relative flex min-h-[calc(100vh-6rem)] items-center justify-center overflow-hidden bg-gradient-to-br from-brand-800 to-brand-950 px-4 py-14">
      <div className="absolute inset-0 bg-hero-mesh" />
      <div className="absolute inset-0 medical-cross-pattern opacity-30" />
      <div className="absolute -right-20 bottom-10 h-72 w-72 animate-blob rounded-full bg-emerald-400/20 blur-3xl" />

      <div className="relative w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <div className="mb-3 flex justify-center">
            <PulseLogo className="h-14 w-14" />
          </div>
          <h1 className="font-heading text-3xl font-extrabold">{t('auth.signup_title')}</h1>
          <p className="mt-1 text-brand-50/80">{t('auth.signup_subtitle')}</p>
        </div>

        <Card padding="lg" className="!rounded-3xl !border-white/40 !shadow-glow">
          {!authReady && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              ℹ️{' '}
              {sw
                ? 'Usajili bado haujawashwa kwenye seva hii. Unaweza kutumia kutafuta vituo na msaidizi wa afya bila akaunti.'
                : 'Sign-ups are not enabled on this server yet. You can still use facility search and the health assistant without an account.'}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label={t('auth.full_name')}
              type="text"
              autoComplete="name"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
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
              autoComplete="new-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              hint={t('auth.password_hint')}
            />
            <Input
              label={t('auth.confirm_password')}
              type="password"
              autoComplete="new-password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm text-green-700">
                {info}
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth loading={submitting} disabled={!authReady}>
              {t('auth.sign_up')}
            </Button>
          </form>

          <div className="mt-5 text-center">
            <Link
              href={`/${locale}/facilities`}
              className="text-sm font-medium text-brand-700 hover:underline"
            >
              {sw ? '← Endelea bila akaunti' : '← Continue without an account'}
            </Link>
          </div>

          <p className="mt-4 text-center text-sm text-ink/60">
            {t('auth.have_account')}{' '}
            <Link href={`/${locale}/login`} className="font-semibold text-brand-700 hover:underline">
              {t('auth.sign_in')}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
