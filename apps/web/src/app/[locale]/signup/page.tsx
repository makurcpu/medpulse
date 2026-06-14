'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, Card, Input } from '@medpulse/ui';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function SignupPage({ params: { locale } }: { params: { locale: string } }) {
  const t = useTranslations();
  const router = useRouter();
  const { signUp, user } = useAuth();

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
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">💓</div>
          <h1 className="text-2xl font-bold text-gray-800">{t('auth.signup_title')}</h1>
          <p className="text-gray-500">{t('auth.signup_subtitle')}</p>
        </div>

        <Card padding="lg">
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
              <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {error}
              </div>
            )}
            {info && (
              <div className="rounded-md bg-green-50 border border-green-200 p-3 text-sm text-green-700">
                {info}
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth loading={submitting}>
              {t('auth.sign_up')}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            {t('auth.have_account')}{' '}
            <Link href={`/${locale}/login`} className="text-red-600 font-medium hover:underline">
              {t('auth.sign_in')}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
