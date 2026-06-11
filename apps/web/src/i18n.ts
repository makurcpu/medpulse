import { notFound } from 'next/navigation';
import { getRequestConfig } from 'next-intl/server';

const locales = ['sw', 'en'];
const defaultLocale = 'sw';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = requested && locales.includes(requested) ? requested : defaultLocale;

  if (!locales.includes(locale)) notFound();

  // Messages live in apps/web/messages/[locale].json
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
