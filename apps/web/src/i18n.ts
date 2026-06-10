import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';

const locales = ['sw', 'en'];

export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as any)) notFound();

  // Messages live in apps/web/messages/[locale].json
  return {
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
