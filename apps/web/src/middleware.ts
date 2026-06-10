import createMiddleware from 'next-intl/middleware';

export default createMiddleware({
  locales: ['sw', 'en'],
  defaultLocale: 'sw', // Swahili first
  localePrefix: 'always',
});

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
