'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Button, Card, Input } from '@medpulse/ui';
import { useAuth } from '@/lib/auth/AuthProvider';

export default function LoginPage({ params: { locale } }: { params: { locale: string } }) {
  const t = useTranslations();
  const router = useRouter();
  const { signIn, user } = useAuth();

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
    <div className="min-h-[calc(100vh-4rem)] bg-gray-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="text-5xl mb-2">💓</div>
          <h1 className="text-2xl font-bold text-gray-800">{t('auth.login_title')}</h1>
          <p className="text-gray-500">{t('auth.login_subtitle')}</p>
        </div>

        <Card padding="lg">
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
              <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <Button type="submit" variant="primary" fullWidth loading={submitting}>
              {t('auth.sign_in')}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            {t('auth.no_account')}{' '}
            <Link href={`/${locale}/signup`} className="text-red-600 font-medium hover:underline">
              {t('auth.sign_up')}
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
