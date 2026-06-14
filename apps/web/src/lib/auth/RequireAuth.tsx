'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { LoadingSpinner } from '@medpulse/ui';
import { useAuth } from './AuthProvider';

export function RequireAuth({
  locale,
  children,
}: {
  locale: string;
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  React.useEffect(() => {
    if (!loading && !user) {
      const next = typeof window !== 'undefined' ? window.location.pathname : '';
      router.replace(`/${locale}/login?next=${encodeURIComponent(next)}`);
    }
  }, [loading, user, locale, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
}
