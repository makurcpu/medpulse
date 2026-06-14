'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import { Button, Card, Badge, LoadingSpinner } from '@medpulse/ui';
import { apiClient } from '@medpulse/api-client';
import { GPSDetector } from '@/components/GPSDetector';
import { RequireAuth } from '@/lib/auth/RequireAuth';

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
    <div className="min-h-screen bg-gray-50">
      <section className="bg-gradient-to-r from-red-600 to-cyan-600 text-white py-10">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">🏥 {t('facility.find_facilities')}</h1>
          <p className="opacity-90">{t('facilities_page.subtitle')}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
        {/* Controls */}
        <aside className="lg:col-span-1 space-y-6">
          <Card padding="lg">
            <h2 className="font-bold text-gray-800 mb-3">{t('location.near_me')}</h2>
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

          <Card padding="lg">
            <h2 className="font-bold text-gray-800 mb-1">{t('facilities_page.metro_title')}</h2>
            <p className="text-sm text-gray-500 mb-3">{t('facilities_page.metro_hint')}</p>
            <div className="flex flex-wrap gap-2">
              {METRO_LOCATIONS.map((loc) => {
                const label = lang === 'sw' ? loc.sw : loc.en;
                const isActive = activeLabel === label;
                return (
                  <button
                    key={loc.id}
                    onClick={() => pickCity(loc)}
                    className={`px-3 py-1.5 rounded-full text-sm border transition ${
                      isActive
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-white text-gray-700 border-gray-300 hover:border-red-500'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card padding="lg">
            <h2 className="font-bold text-gray-800 mb-3">{t('common.filter')}</h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => onType('')}
                className={`px-3 py-1.5 rounded-full text-sm border ${
                  type === '' ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white text-gray-700 border-gray-300'
                }`}
              >
                {t('facilities_page.all_types')}
              </button>
              {FACILITY_TYPES.map((ft) => (
                <button
                  key={ft}
                  onClick={() => onType(ft)}
                  className={`px-3 py-1.5 rounded-full text-sm border ${
                    type === ft ? 'bg-cyan-600 text-white border-cyan-600' : 'bg-white text-gray-700 border-gray-300'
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
            <p className="text-sm text-gray-600 mb-4">
              📍 {t('facilities_page.showing_near')}{' '}
              <span className="font-semibold">{activeLabel}</span>
            </p>
          )}

          {loading && (
            <div className="py-16">
              <LoadingSpinner size="lg" />
            </div>
          )}

          {!loading && error && (
            <div className="rounded-md bg-red-50 border border-red-200 p-4 text-red-700">{error}</div>
          )}

          {!loading && !error && !searched && (
            <Card padding="lg">
              <p className="text-gray-600">{t('facilities_page.empty_prompt')}</p>
            </Card>
          )}

          {!loading && !error && searched && results.length === 0 && (
            <Card padding="lg">
              <p className="text-gray-600">{t('facilities_page.no_results')}</p>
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

  return (
    <Card padding="lg" hover>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-lg font-bold text-gray-800">{facility.name}</h3>
            {facility.type && <Badge variant="info">{t(`facility.${facility.type}`)}</Badge>}
            {facility.isOpen != null &&
              (facility.isOpen ? (
                <Badge variant="success">{t('facility.open_now')}</Badge>
              ) : (
                <Badge variant="neutral">{lang === 'sw' ? 'Imefungwa' : 'Closed'}</Badge>
              ))}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {[facility.ward, facility.county].filter(Boolean).join(', ')}
            {km && (
              <span className="ml-2 text-cyan-700 font-medium">
                · {km} km {t('location.distance').toLowerCase()}
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mt-4">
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
  return (
    <RequireAuth locale={locale}>
      <FacilitiesInner locale={locale} />
    </RequireAuth>
  );
}
