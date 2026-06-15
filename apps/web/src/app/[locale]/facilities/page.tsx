'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Button, Card, Badge, LoadingSpinner } from '@medpulse/ui';
import { apiClient } from '@medpulse/api-client';
import { GPSDetector } from '@/components/GPSDetector';

// Nairobi Metropolitan quick-pick locations (Nairobi, Kiambu, Machakos, Kajiado).
const METRO_LOCATIONS: Array<{ id: string; en: string; sw: string; lat: number; lng: number }> = [
  { id: 'cbd', en: 'Nairobi CBD', sw: 'Jiji la Nairobi', lat: -1.2864, lng: 36.8172 },
  { id: 'westlands', en: 'Westlands', sw: 'Westlands', lat: -1.2649, lng: 36.803 },
  { id: 'kasarani', en: 'Kasarani', sw: 'Kasarani', lat: -1.22, lng: 36.8969 },
  { id: 'embakasi', en: 'Embakasi', sw: 'Embakasi', lat: -1.318, lng: 36.894 },
  { id: 'karen', en: 'Karen', sw: 'Karen', lat: -1.319, lng: 36.706 },
  { id: 'thika', en: 'Thika', sw: 'Thika', lat: -1.0333, lng: 37.0693 },
  { id: 'kiambu', en: 'Kiambu Town', sw: 'Mji wa Kiambu', lat: -1.1714, lng: 36.8356 },
  { id: 'ruiru', en: 'Ruiru', sw: 'Ruiru', lat: -1.145, lng: 36.958 },
  { id: 'kitengela', en: 'Kitengela', sw: 'Kitengela', lat: -1.47, lng: 36.96 },
  { id: 'ngong', en: 'Ngong', sw: 'Ngong', lat: -1.353, lng: 36.655 },
  { id: 'machakos', en: 'Machakos Town', sw: 'Mji wa Machakos', lat: -1.5177, lng: 37.2634 },
  { id: 'athiriver', en: 'Athi River', sw: 'Athi River', lat: -1.4564, lng: 36.9785 },
];

const FACILITY_TYPES = [
  'hospital',
  'clinic',
  'pharmacy',
  'laboratory',
  'ambulance',
  'emergency_center',
  'health_post',
] as const;

interface ResultRow {
  id: string;
  name: string;
  type: string;
  distanceMeters?: number;
  county?: string;
  ward?: string;
  phone?: string | null;
  isOpen?: boolean;
}

function normalize(row: any): ResultRow {
  return {
    id: row.facility_id ?? row.id,
    name: row.facility_name ?? row.name ?? row.name_en,
    type: row.facility_type ?? row.type,
    distanceMeters: row.distance_meters ?? row.distance,
    county: row.county_name,
    ward: row.ward_name,
    phone: row.phone ?? row.emergency_phone,
    isOpen: row.is_open ?? (row.availability ? row.availability === 'open' : undefined),
  };
}

function FacilitiesInner({ locale }: { locale: string }) {
  const t = useTranslations();
  const lang = locale as 'sw' | 'en';

  const [coords, setCoords] = React.useState<{ lat: number; lng: number } | null>(null);
  const [activeLabel, setActiveLabel] = React.useState<string | null>(null);
  const [type, setType] = React.useState<string>('');
  const [results, setResults] = React.useState<ResultRow[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [searched, setSearched] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    apiClient.setLanguage(lang);
  }, [lang]);

  const runSearch = React.useCallback(
    async (lat: number, lng: number, facilityType: string) => {
      setLoading(true);
      setError(null);
      setSearched(true);
      const res = await apiClient.searchFacilities({
        latitude: lat,
        longitude: lng,
        maxDistance: 20000,
        ...(facilityType ? { type: facilityType as any } : {}),
      });
      setLoading(false);
      if (res.success && Array.isArray(res.data)) {
        setResults((res.data as any[]).map(normalize));
      } else {
        setError(res.error?.message || t('errors.something_went_wrong'));
        setResults([]);
      }
    },
    [t]
  );

  const pickCity = (loc: (typeof METRO_LOCATIONS)[number]) => {
    setCoords({ lat: loc.lat, lng: loc.lng });
    setActiveLabel(lang === 'sw' ? loc.sw : loc.en);
    runSearch(loc.lat, loc.lng, type);
  };

  const onType = (newType: string) => {
    setType(newType);
    if (coords) runSearch(coords.lat, coords.lng, newType);
  };

  return (
    <div className="min-h-screen bg-[#f6fbfc]">
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-brand-800 to-brand-950 py-14 text-white">
        <div className="absolute inset-0 -z-10 bg-hero-mesh" />
        <div className="absolute inset-0 -z-10 medical-cross-pattern opacity-30" />
        <div className="container mx-auto px-4">
          <span className="section-eyebrow border-white/25 bg-white/10 text-white">
            🏥 {lang === 'sw' ? 'Vituo vya Afya' : 'Healthcare Facilities'}
          </span>
          <h1 className="mt-4 font-heading text-3xl font-extrabold sm:text-4xl">
            {t('facility.find_facilities')}
          </h1>
          <p className="mt-2 max-w-2xl text-brand-50/85">{t('facilities_page.subtitle')}</p>
        </div>
      </section>

      <div className="container mx-auto grid gap-8 px-4 py-8 lg:grid-cols-3">
        {/* Controls */}
        <aside className="space-y-6 lg:col-span-1">
          <Card padding="lg" className="!rounded-2xl !border-brand-100 !shadow-soft">
            <h2 className="mb-3 font-heading font-bold text-ink">{t('location.near_me')}</h2>
            <GPSDetector
              language={lang}
              onLocationDetected={(loc) => {
                const { latitude, longitude } = loc.coordinates;
                setCoords({ lat: latitude, lng: longitude });
                setActiveLabel(t('location.near_me'));
                runSearch(latitude, longitude, type);
              }}
              onError={(e) => setError(e)}
            />
          </Card>

          <Card padding="lg" className="!rounded-2xl !border-brand-100 !shadow-soft">
            <h2 className="mb-1 font-heading font-bold text-ink">{t('facilities_page.metro_title')}</h2>
            <p className="mb-3 text-sm text-ink/50">{t('facilities_page.metro_hint')}</p>
            <div className="flex flex-wrap gap-2">
              {METRO_LOCATIONS.map((loc) => {
                const label = lang === 'sw' ? loc.sw : loc.en;
                const isActive = activeLabel === label;
                return (
                  <button
                    key={loc.id}
                    onClick={() => pickCity(loc)}
                    className={`rounded-full border px-3 py-1.5 text-sm transition ${
                      isActive
                        ? 'border-brand-600 bg-brand-600 text-white shadow-soft'
                        : 'border-brand-200 bg-white text-ink/70 hover:border-brand-500 hover:text-brand-700'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card padding="lg" className="!rounded-2xl !border-brand-100 !shadow-soft">
            <h2 className="mb-3 font-heading font-bold text-ink">{t('common.filter')}</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onType('')}
                className={`rounded-full border px-3 py-1.5 text-sm transition ${
                  type === ''
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-brand-200 bg-white text-ink/70 hover:border-brand-500'
                }`}
              >
                {t('facilities_page.all_types')}
              </button>
              {FACILITY_TYPES.map((ft) => (
                <button
                  key={ft}
                  onClick={() => onType(ft)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${
                    type === ft
                      ? 'border-brand-600 bg-brand-600 text-white'
                      : 'border-brand-200 bg-white text-ink/70 hover:border-brand-500'
                  }`}
                >
                  {t(`facility.${ft}`)}
                </button>
              ))}
            </div>
          </Card>
        </aside>

        {/* Results */}
        <main className="lg:col-span-2">
          {activeLabel && (
            <p className="mb-4 text-sm text-ink/60">
              📍 {t('facilities_page.showing_near')}{' '}
              <span className="font-semibold text-brand-700">{activeLabel}</span>
            </p>
          )}

          {loading && (
            <div className="py-16">
              <LoadingSpinner size="lg" />
            </div>
          )}

          {!loading && error && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
          )}

          {!loading && !error && !searched && (
            <Card padding="lg" className="!rounded-2xl !border-brand-100 !shadow-soft">
              <div className="flex flex-col items-center py-8 text-center">
                <div className="mb-3 text-5xl">🗺️</div>
                <p className="max-w-sm text-ink/60">{t('facilities_page.empty_prompt')}</p>
              </div>
            </Card>
          )}

          {!loading && !error && searched && results.length === 0 && (
            <Card padding="lg" className="!rounded-2xl !border-brand-100 !shadow-soft">
              <p className="text-ink/60">{t('facilities_page.no_results')}</p>
            </Card>
          )}

          <div className="space-y-4">
            {results.map((f) => (
              <FacilityCard key={f.id} facility={f} lang={lang} t={t} />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}

function FacilityCard({
  facility,
  lang,
  t,
}: {
  facility: ResultRow;
  lang: 'sw' | 'en';
  t: ReturnType<typeof useTranslations>;
}) {
  const km =
    facility.distanceMeters != null ? (facility.distanceMeters / 1000).toFixed(1) : null;
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(facility.name)}`;

  const typeIcon: Record<string, string> = {
    hospital: '🏥',
    clinic: '🩺',
    pharmacy: '💊',
    laboratory: '🔬',
    ambulance: '🚑',
    emergency_center: '🚨',
    health_post: '➕',
  };

  return (
    <Card padding="lg" hover className="hover-lift !rounded-2xl !border-brand-100 !shadow-soft">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 flex-none items-center justify-center rounded-xl bg-gradient-to-br from-brand-100 to-brand-50 text-2xl">
          {typeIcon[facility.type] ?? '🏥'}
        </span>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-lg font-bold text-ink">{facility.name}</h3>
            {facility.type && <Badge variant="info">{t(`facility.${facility.type}`)}</Badge>}
            {facility.isOpen != null &&
              (facility.isOpen ? (
                <Badge variant="success">{t('facility.open_now')}</Badge>
              ) : (
                <Badge variant="neutral">{lang === 'sw' ? 'Imefungwa' : 'Closed'}</Badge>
              ))}
          </div>
          <p className="mt-1 text-sm text-ink/50">
            {[facility.ward, facility.county].filter(Boolean).join(', ')}
            {km && (
              <span className="ml-2 font-semibold text-brand-700">
                · {km} km {t('location.distance').toLowerCase()}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {facility.phone && (
          <a href={`tel:${facility.phone}`}>
            <Button variant="primary" size="sm">
              📞 {t('facility.call_facility')}
            </Button>
          </a>
        )}
        <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
          <Button variant="ghost" size="sm">
            🗺️ {t('facility.get_directions')}
          </Button>
        </a>
      </div>
    </Card>
  );
}

export default function FacilitiesPage({ params: { locale } }: { params: { locale: string } }) {
  return <FacilitiesInner locale={locale} />;
}
