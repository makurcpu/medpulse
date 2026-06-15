import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { EmergencyHotlines } from '@medpulse/ui';
import { Reveal } from '@/components/landing/Reveal';
import { CountUp } from '@/components/landing/CountUp';
import { SmartImage } from '@/components/landing/SmartImage';

const IMG = {
  heroDoctor:
    'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=900&q=80',
  care:
    'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=900&q=80',
  assistant:
    'https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=1000&q=80',
  ambulance:
    'https://images.unsplash.com/photo-1587745416684-47953f16f02f?auto=format&fit=crop&w=900&q=80',
};

export default function HomePage({ params: { locale } }: { params: { locale: string } }) {
  const t = useTranslations();
  const sw = locale === 'sw';

  return (
    <div className="overflow-hidden bg-[#f6fbfc]">
      <EmergencyHotlines language={locale as 'sw' | 'en'} position="bottom-right" />

      {/* ───────────────────────── HERO ───────────────────────── */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-brand-950 via-brand-800 to-brand-700 text-white">
        <div className="absolute inset-0 -z-10 bg-hero-mesh" />
        <div className="absolute inset-0 -z-10 medical-cross-pattern opacity-40" />
        <div className="absolute -left-24 top-10 -z-10 h-72 w-72 animate-blob bg-brand-400/30 blur-3xl" />
        <div className="absolute -right-16 bottom-0 -z-10 h-80 w-80 animate-blob bg-emerald-400/20 blur-3xl [animation-delay:3s]" />

        <div className="container mx-auto grid items-center gap-12 px-4 py-20 lg:grid-cols-2 lg:py-28">
          <div>
            <Reveal>
              <span className="section-eyebrow border-white/25 bg-white/10 text-white">
                <span className="inline-block h-2 w-2 animate-pulse-soft rounded-full bg-emerald-300" />
                {sw ? 'Afya Yako, Msaada Wako' : 'Your Health, Your Help'}
              </span>
            </Reveal>

            <Reveal delay={80}>
              <h1 className="mt-6 font-heading text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                {sw ? 'Huduma za afya' : 'Quality healthcare'}{' '}
                <span className="relative whitespace-nowrap">
                  <span className="bg-gradient-to-r from-cyan-200 via-white to-emerald-200 bg-clip-text text-transparent">
                    {sw ? 'karibu nawe' : 'near you'}
                  </span>
                </span>
                <br />
                {sw ? 'wakati wowote, popote.' : 'anytime, anywhere.'}
              </h1>
            </Reveal>

            <Reveal delay={160}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-brand-50/90">
                {sw
                  ? 'Pata hospitali, kliniki, maduka ya dawa na gari la wagonjwa zilizothibitishwa kote Kenya — pamoja na msaidizi wa afya wa AI kwa Kiswahili na Kiingereza.'
                  : 'Find verified hospitals, clinics, pharmacies and ambulances across Kenya — plus a bilingual AI health assistant in Swahili and English.'}
              </p>
            </Reveal>

            {/* Search bar */}
            <Reveal delay={240}>
              <Link
                href={`/${locale}/facilities`}
                className="group mt-8 flex max-w-xl items-center gap-3 rounded-2xl bg-white/95 p-2 pl-5 shadow-glow ring-1 ring-white/40 transition hover:bg-white"
              >
                <span className="text-xl">🔍</span>
                <span className="flex-1 truncate text-left text-ink/50">
                  {t('facility.search_placeholder')}
                </span>
                <span className="btn-primary px-5 py-2.5 text-sm">
                  {t('common.search')}
                </span>
              </Link>
            </Reveal>

            <Reveal delay={320}>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={`/${locale}/facilities`} className="btn-emergency">
                  🏥 {t('facility.find_facilities')}
                </Link>
                <Link href={`/${locale}/assistant`} className="btn-ghost">
                  🤖 {t('chat.title')}
                </Link>
              </div>
            </Reveal>

            <Reveal delay={400}>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-brand-50/80">
                <span className="flex items-center gap-2">
                  <span className="text-emerald-300">✓</span>
                  {sw ? 'Kaunti 47 zote' : 'All 47 counties'}
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-emerald-300">✓</span>
                  {sw ? 'Msaada wa saa 24' : '24/7 emergency support'}
                </span>
                <span className="flex items-center gap-2">
                  <span className="text-emerald-300">✓</span>
                  {sw ? 'Kiswahili na Kiingereza' : 'Swahili & English'}
                </span>
              </div>
            </Reveal>
          </div>

          {/* Hero visual */}
          <Reveal direction="right" delay={200} className="relative hidden lg:block">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-md">
              <div className="absolute inset-0 rotate-3 rounded-[2rem] bg-gradient-to-br from-cyan-400/40 to-emerald-400/30 blur-md" />
              <div className="relative h-full w-full overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-500 to-brand-800 shadow-card ring-1 ring-white/30">
                <SmartImage
                  src={IMG.heroDoctor}
                  alt={sw ? 'Mtaalamu wa afya' : 'Healthcare professional'}
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Floating stat cards */}
              <div className="absolute -left-6 top-10 animate-float">
                <div className="glass rounded-2xl px-4 py-3 text-ink shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-xl">
                      🏥
                    </span>
                    <div>
                      <p className="text-xs text-ink/50">
                        {sw ? 'Hospitali ya karibu' : 'Nearest hospital'}
                      </p>
                      <p className="text-sm font-bold">1.2 km</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -right-6 bottom-24 animate-float [animation-delay:1.5s]">
                <div className="glass rounded-2xl px-4 py-3 text-ink shadow-card">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-xl">
                      🚑
                    </span>
                    <div>
                      <p className="text-xs text-ink/50">{sw ? 'Gari la wagonjwa' : 'Ambulance ETA'}</p>
                      <p className="text-sm font-bold">8 min</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-6 left-8 animate-float-slow">
                <div className="glass flex items-center gap-2 rounded-full px-4 py-2 text-ink shadow-card">
                  <span className="relative flex h-3 w-3">
                    <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-emerald-400" />
                    <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
                  </span>
                  <span className="text-sm font-semibold">
                    {sw ? 'Inapatikana sasa' : 'Live now'}
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>

        {/* wave divider */}
        <div className="pointer-events-none">
          <svg viewBox="0 0 1440 100" className="block h-[60px] w-full fill-[#f6fbfc]" preserveAspectRatio="none">
            <path d="M0,40 C360,100 1080,0 1440,60 L1440,100 L0,100 Z" />
          </svg>
        </div>
      </section>

      {/* ─────────────────── EMERGENCY HOTLINES STRIP ─────────────────── */}
      <section className="container mx-auto -mt-8 px-4">
        <Reveal>
          <div className="rounded-3xl bg-gradient-to-r from-red-600 to-rose-600 p-1 shadow-emergency">
            <div className="grid gap-px overflow-hidden rounded-[1.35rem] sm:grid-cols-2 lg:grid-cols-4">
              {[
                { n: '999', l: sw ? 'Dharura Kenya' : 'Kenya Emergency', i: '🚨' },
                { n: '112', l: sw ? 'Dharura ya kimataifa' : 'Intl. Emergency', i: '📞' },
                { n: '1192', l: sw ? 'Gari la wagonjwa' : 'Ambulance', i: '🚑' },
                { n: '1190', l: sw ? 'Polisi' : 'Police', i: '👮' },
              ].map((h) => (
                <a
                  key={h.n}
                  href={`tel:${h.n}`}
                  className="group flex items-center gap-3 bg-red-600 px-5 py-4 text-white transition hover:bg-red-700"
                >
                  <span className="text-2xl transition-transform group-hover:scale-110">{h.i}</span>
                  <div>
                    <p className="text-2xl font-extrabold leading-none">{h.n}</p>
                    <p className="text-xs text-red-50/90">{h.l}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* ───────────────────────── SERVICES ───────────────────────── */}
      <section className="container mx-auto px-4 py-20 lg:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="section-eyebrow">{sw ? 'Huduma Zetu' : 'What we offer'}</span>
          <h2 className="mt-4 font-heading text-3xl font-extrabold text-ink sm:text-4xl">
            {sw ? 'Kila kitu unachohitaji kwa afya yako' : 'Everything you need for your health'}
          </h2>
          <p className="mt-4 text-lg text-ink/60">
            {sw
              ? 'Kutoka kutafuta vituo hadi ushauri wa haraka — MedPulse iko nawe kila hatua.'
              : 'From finding facilities to instant guidance — MedPulse is with you every step.'}
          </p>
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: '🏥',
              tint: 'from-brand-500 to-brand-700',
              title: t('home.features.find_facilities'),
              desc: t('home.features.find_facilities_desc'),
              href: `/${locale}/facilities`,
            },
            {
              icon: '🤖',
              tint: 'from-emerald-500 to-green-700',
              title: t('home.features.ai_chatbot'),
              desc: t('home.features.ai_chatbot_desc'),
              href: `/${locale}/assistant`,
            },
            {
              icon: '🚑',
              tint: 'from-red-500 to-rose-700',
              title: t('home.features.ambulance'),
              desc: t('home.features.ambulance_desc'),
              href: `/${locale}/facilities`,
            },
            {
              icon: '📍',
              tint: 'from-sky-500 to-blue-700',
              title: sw ? 'Vituo Karibu Nawe' : 'Location-Based Search',
              desc: sw
                ? 'Gundua mahali pako na upate vituo vilivyo karibu kwa umbali halisi.'
                : 'Detect your location and discover the closest facilities by real distance.',
              href: `/${locale}/facilities`,
            },
            {
              icon: '🩺',
              tint: 'from-cyan-500 to-teal-700',
              title: sw ? 'Vituo Vilivyothibitishwa' : 'Verified Facilities',
              desc: sw
                ? 'Taarifa za kuaminika kuhusu hospitali, huduma na nyakati za kufunguliwa.'
                : 'Trusted details on hospitals, services offered, and opening hours.',
              href: `/${locale}/facilities`,
            },
            {
              icon: '🌍',
              tint: 'from-amber-500 to-orange-700',
              title: sw ? 'Lugha Mbili' : 'Bilingual Care',
              desc: sw
                ? 'Tumia MedPulse kwa Kiswahili au Kiingereza — chaguo ni lako.'
                : 'Use MedPulse fully in Swahili or English — the choice is yours.',
              href: `/${locale}/assistant`,
            },
          ].map((s, i) => (
            <Reveal key={s.title} delay={i * 70}>
              <Link
                href={s.href}
                className="hover-lift group flex h-full flex-col rounded-3xl border border-brand-100 bg-white p-7 shadow-soft"
              >
                <span
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${s.tint} text-2xl text-white shadow-soft`}
                >
                  {s.icon}
                </span>
                <h3 className="mt-5 font-heading text-xl font-bold text-ink">{s.title}</h3>
                <p className="mt-2 flex-1 text-ink/60">{s.desc}</p>
                <span className="mt-5 inline-flex items-center gap-1 font-semibold text-brand-700 transition-all group-hover:gap-2">
                  {sw ? 'Jifunze zaidi' : 'Learn more'} →
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────────────── HOW IT WORKS ───────────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">{sw ? 'Jinsi inavyofanya kazi' : 'How it works'}</span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold text-ink sm:text-4xl">
              {sw ? 'Pata msaada kwa hatua tatu' : 'Get help in three simple steps'}
            </h2>
          </Reveal>

          <div className="relative mt-16 grid gap-10 md:grid-cols-3">
            {/* connecting line */}
            <div className="absolute left-0 right-0 top-9 hidden h-0.5 bg-gradient-to-r from-brand-200 via-brand-300 to-emerald-200 md:block" />
            {[
              {
                n: '1',
                icon: '📍',
                title: sw ? 'Gundua mahali pako' : 'Share your location',
                desc: sw
                  ? 'Ruhusu MedPulse kujua ulipo au chagua mji wako.'
                  : 'Allow MedPulse to detect where you are, or pick your town.',
              },
              {
                n: '2',
                icon: '🔎',
                title: sw ? 'Tafuta huduma' : 'Find the right care',
                desc: sw
                  ? 'Ona hospitali, kliniki na maduka ya dawa yaliyo karibu.'
                  : 'Browse nearby hospitals, clinics and pharmacies instantly.',
              },
              {
                n: '3',
                icon: '💬',
                title: sw ? 'Pata msaada' : 'Get guidance & go',
                desc: sw
                  ? 'Piga simu, pata maelekezo au ongea na msaidizi wa AI.'
                  : 'Call, get directions, or chat with the AI assistant.',
              },
            ].map((step, i) => (
              <Reveal key={step.n} delay={i * 120} className="relative">
                <div className="flex flex-col items-center text-center">
                  <div className="relative z-10 flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-3xl text-white shadow-glow ring-8 ring-white">
                    <span className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold text-white ring-4 ring-white">
                      {step.n}
                    </span>
                    <span className="p-3">{step.icon}</span>
                  </div>
                  <h3 className="mt-6 font-heading text-xl font-bold text-ink">{step.title}</h3>
                  <p className="mt-2 max-w-xs text-ink/60">{step.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────── STATS / COVERAGE ───────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-800 to-brand-950 py-20 text-white lg:py-24">
        <div className="absolute inset-0 medical-cross-pattern opacity-30" />
        <div className="container relative mx-auto px-4">
          <Reveal className="mx-auto max-w-2xl text-center">
            <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">
              {sw ? 'Tunafikia Kenya nzima' : 'Coverage across all of Kenya'}
            </h2>
            <p className="mt-4 text-brand-50/80">
              {sw
                ? 'Data ya kiutawala kutoka Kaunti hadi Wadi, ikikusaidia kupata huduma popote ulipo.'
                : 'Administrative data from County to Ward, helping you find care wherever you are.'}
            </p>
          </Reveal>

          <div className="mt-14 grid grid-cols-2 gap-6 lg:grid-cols-4">
            {[
              { end: 47, label: sw ? 'Kaunti' : 'Counties' },
              { end: 290, label: sw ? 'Majimbo' : 'Constituencies' },
              { end: 1450, label: sw ? 'Wadi' : 'Wards' },
              { end: 24, suffix: '/7', label: sw ? 'Msaada' : 'Support' },
            ].map((stat, i) => (
              <Reveal key={stat.label} delay={i * 90}>
                <div className="glass-dark rounded-3xl p-6 text-center">
                  <div className="font-heading text-4xl font-extrabold text-white sm:text-5xl">
                    <CountUp end={stat.end} suffix={stat.suffix} />
                  </div>
                  <p className="mt-2 text-sm font-medium uppercase tracking-wide text-brand-100/80">
                    {stat.label}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────── AI ASSISTANT HIGHLIGHT ───────────────────── */}
      <section className="container mx-auto px-4 py-20 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal direction="left">
            <div className="relative">
              <div className="absolute -inset-3 -z-10 rotate-2 rounded-[2rem] bg-gradient-to-br from-emerald-300/40 to-brand-300/40 blur-md" />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-gradient-to-br from-emerald-500 to-brand-700 shadow-card">
                <SmartImage
                  src={IMG.assistant}
                  alt={sw ? 'Msaidizi wa afya' : 'Health assistant'}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -right-4 max-w-[220px] animate-float">
                <div className="glass rounded-2xl p-4 text-ink shadow-card">
                  <p className="text-xs font-semibold text-emerald-700">
                    {sw ? 'Msaidizi wa AI' : 'AI Assistant'}
                  </p>
                  <p className="mt-1 text-sm leading-snug text-ink/70">
                    {sw
                      ? '"Nina homa na maumivu ya kichwa..."'
                      : '"I have a fever and headache..."'}
                  </p>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal direction="right">
            <span className="section-eyebrow border-emerald-200 bg-emerald-50 text-emerald-700">
              {sw ? 'Msaidizi wa Afya wa AI' : 'AI Health Assistant'}
            </span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold text-ink sm:text-4xl">
              {sw ? 'Ushauri wa haraka, faragha, kwa lugha yako' : 'Instant, private guidance in your language'}
            </h2>
            <p className="mt-4 text-lg text-ink/60">
              {sw
                ? 'Eleza dalili zako kwa Kiswahili au Kiingereza na upate mwongozo rahisi wa nini cha kufanya na jinsi hali yako ilivyo ya dharura.'
                : 'Describe your symptoms in Swahili or English and get clear guidance on what to do and how urgent your situation may be.'}
            </p>

            <ul className="mt-6 space-y-3">
              {[
                sw ? 'Eleza dalili kwa Kiswahili au Kiingereza' : 'Describe symptoms in Swahili or English',
                sw ? 'Pata mwongozo rahisi wa hatua zinazofuata' : 'Get clear, simple next-step guidance',
                sw ? 'Elewa jinsi hali yako ilivyo ya dharura' : 'Understand how urgent your situation is',
                sw ? 'Elekezwa kwa aina sahihi ya kituo' : 'Get pointed to the right kind of facility',
              ].map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
                    ✓
                  </span>
                  <span className="text-ink/75">{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/${locale}/assistant`} className="btn-primary">
                🤖 {sw ? 'Anza Mazungumzo' : 'Start a conversation'}
              </Link>
            </div>

            <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
              ⚠️ {t('assistant.emergency_note')}
            </p>
          </Reveal>
        </div>
      </section>

      {/* ───────────────────── TESTIMONIALS / TRUST ───────────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <div className="container mx-auto px-4">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="section-eyebrow">{sw ? 'Imani ya watumiaji' : 'Trusted by communities'}</span>
            <h2 className="mt-4 font-heading text-3xl font-extrabold text-ink sm:text-4xl">
              {sw ? 'Watu wanavyotumia MedPulse' : 'How people use MedPulse'}
            </h2>
          </Reveal>

          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {[
              {
                name: 'Amina W.',
                place: 'Nairobi',
                color: 'from-brand-500 to-brand-700',
                quote: sw
                  ? 'Nilipata kliniki iliyo wazi usiku haraka sana. Ilirahisisha kila kitu.'
                  : 'I found an open clinic at night within seconds. It made everything easier.',
              },
              {
                name: 'Brian O.',
                place: 'Kisumu',
                color: 'from-emerald-500 to-green-700',
                quote: sw
                  ? 'Msaidizi wa AI ulinieleza dalili zangu kwa Kiswahili. Nilijiamini zaidi.'
                  : 'The AI assistant explained my symptoms in Swahili. I felt more confident.',
              },
              {
                name: 'Wanjiru K.',
                place: 'Nakuru',
                color: 'from-red-500 to-rose-700',
                quote: sw
                  ? 'Nambari za dharura na hospitali za karibu ziko mahali pamoja. Muhimu sana.'
                  : 'Emergency numbers and nearby hospitals in one place. Incredibly useful.',
              },
            ].map((tm, i) => (
              <Reveal key={tm.name} delay={i * 90}>
                <figure className="hover-lift flex h-full flex-col rounded-3xl border border-brand-100 bg-[#f6fbfc] p-7 shadow-soft">
                  <div className="mb-3 text-3xl text-brand-300">“</div>
                  <blockquote className="flex-1 text-ink/75">{tm.quote}</blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br ${tm.color} font-bold text-white`}
                    >
                      {tm.name.charAt(0)}
                    </span>
                    <div>
                      <p className="font-semibold text-ink">{tm.name}</p>
                      <p className="text-sm text-ink/50">{tm.place}</p>
                    </div>
                    <span className="ml-auto text-amber-400">★★★★★</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────── FINAL CTA ───────────────────── */}
      <section className="container mx-auto px-4 pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 px-6 py-16 text-center text-white shadow-card sm:px-12">
            <div className="absolute inset-0 medical-cross-pattern opacity-30" />
            <div className="absolute -right-10 -top-10 h-48 w-48 animate-blob bg-emerald-400/20 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <div className="mx-auto mb-6 flex h-16 w-16 animate-beat items-center justify-center rounded-2xl bg-white/15 text-4xl">
                💓
              </div>
              <h2 className="font-heading text-3xl font-extrabold sm:text-4xl">
                {sw ? 'Anza kutumia MedPulse leo' : 'Start using MedPulse today'}
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-brand-50/85">
                {sw
                  ? 'Jiunge bure na upate huduma za afya zilizothibitishwa popote ulipo Kenya.'
                  : 'Join free and access verified healthcare wherever you are in Kenya.'}
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href={`/${locale}/signup`} className="btn-emergency">
                  {t('auth.sign_up')}
                </Link>
                <Link href={`/${locale}/facilities`} className="btn-ghost">
                  {t('facility.find_facilities')}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ───────────────────── FOOTER ───────────────────── */}
      <footer className="bg-ink text-brand-50">
        <div className="container mx-auto grid gap-10 px-4 py-14 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl">💓</span>
              <span className="font-heading text-xl font-extrabold text-white">MedPulse</span>
            </div>
            <p className="mt-4 text-sm text-brand-100/70">
              {sw
                ? 'Afya Yako, Msaada Wako. Huduma za afya za dharura kote Kenya.'
                : 'Your Health, Your Help. Emergency healthcare access across Kenya.'}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white">{sw ? 'Huduma' : 'Services'}</h4>
            <ul className="mt-4 space-y-2 text-sm text-brand-100/70">
              <li>
                <Link href={`/${locale}/facilities`} className="hover:text-white">
                  {t('nav.facilities')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/assistant`} className="hover:text-white">
                  {t('nav.assistant')}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/signup`} className="hover:text-white">
                  {t('auth.sign_up')}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white">{sw ? 'Nambari za Dharura' : 'Emergency Numbers'}</h4>
            <ul className="mt-4 space-y-2 text-sm text-brand-100/70">
              <li>
                <a href="tel:999" className="hover:text-white">🚨 999 — {sw ? 'Dharura' : 'Emergency'}</a>
              </li>
              <li>
                <a href="tel:112" className="hover:text-white">📞 112 — {sw ? 'Kimataifa' : 'International'}</a>
              </li>
              <li>
                <a href="tel:1192" className="hover:text-white">🚑 1192 — {sw ? 'Gari la wagonjwa' : 'Ambulance'}</a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white">{sw ? 'Kuhusu' : 'About'}</h4>
            <p className="mt-4 text-sm text-brand-100/70">
              {sw
                ? 'MedPulse imejengwa kwa upendo kwa ajili ya Kenya.'
                : 'MedPulse is built with love for Kenya.'}{' '}
              🇰🇪
            </p>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-brand-100/60 sm:flex-row">
            <p>© {new Date().getFullYear()} MedPulse Kenya. {sw ? 'Haki zote zimehifadhiwa.' : 'All rights reserved.'}</p>
            <p>{sw ? 'Imetengenezwa na upendo kwa Kenya' : 'Made with love for Kenya'} 🇰🇪</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
