import { useTranslations } from 'next-intl';
import { EmergencyHotlines } from '@medpulse/ui';
import Link from 'next/link';

export default function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const t = useTranslations();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Emergency Hotlines - Always Visible */}
      <EmergencyHotlines language={locale as 'sw' | 'en'} position="bottom-right" />

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-red-600 via-cyan-600 to-green-600 text-white py-16">
        <div className="container mx-auto px-4">
          {/* MedPulse Logo */}
          <div className="flex items-center gap-4 mb-6">
            <div className="text-6xl">💓</div>
            <div>
              <h1 className="text-5xl font-bold font-heading">MedPulse</h1>
              <p className="text-lg opacity-90">{t('brand.tagline')}</p>
            </div>
          </div>

          <h2 className="text-4xl font-semibold mb-4">{t('home.hero.title')}</h2>
          <p className="text-xl mb-8 opacity-90">{t('home.hero.subtitle')}</p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap gap-4">
            <Link
              href={`/${locale}/facilities`}
              className="bg-white text-red-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
            >
              🏥 {t('facility.find_facilities')}
            </Link>
            <Link
              href={`/${locale}/assistant`}
              className="bg-green-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-green-700 transition"
            >
              🤖 {t('chat.title')}
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            {locale === 'sw' ? 'Huduma Zetu' : 'Our Services'}
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon="🏥"
              title={t('home.features.find_facilities')}
              description={t('home.features.find_facilities_desc')}
              href={`/${locale}/facilities`}
            />
            <FeatureCard
              icon="🤖"
              title={t('home.features.ai_chatbot')}
              description={t('home.features.ai_chatbot_desc')}
              href={`/${locale}/assistant`}
            />
            <FeatureCard
              icon="🚑"
              title={t('home.features.ambulance')}
              description={t('home.features.ambulance_desc')}
              href={`/${locale}/facilities`}
            />
          </div>
        </div>
      </section>

      {/* Quick Stats */}
      <section className="bg-gray-100 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <StatCard number="47" label={locale === 'sw' ? 'Kaunti' : 'Counties'} />
            <StatCard number="290" label={locale === 'sw' ? 'Majimbo' : 'Constituencies'} />
            <StatCard number="1,450" label={locale === 'sw' ? 'Wadi' : 'Wards'} />
            <StatCard number="24/7" label={locale === 'sw' ? 'Msaada' : 'Support'} />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-lg mb-2">💓 MedPulse Kenya</p>
          <p className="text-sm opacity-75">
            {locale === 'sw'
              ? 'Afya Yako, Msaada Wako'
              : 'Healthcare Access at Your Fingertips'}
          </p>
          <p className="text-xs opacity-50 mt-4">
            {locale === 'sw' ? 'Imetengenezwa na upendo kwa Kenya' : 'Made with love for Kenya'} 🇰🇪
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  href,
}: {
  icon: string;
  title: string;
  description: string;
  href: string;
}) {
  return (
    <Link href={href}>
      <div className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition cursor-pointer">
        <div className="text-5xl mb-4">{icon}</div>
        <h3 className="text-xl font-bold mb-2 text-gray-800">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
    </Link>
  );
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <div className="text-4xl font-bold text-red-600 mb-2">{number}</div>
      <div className="text-gray-600">{label}</div>
    </div>
  );
}
