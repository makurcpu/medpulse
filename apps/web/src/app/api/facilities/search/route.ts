import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const lang = (req.headers.get('accept-language') ?? 'sw') as 'sw' | 'en';

    const {
      latitude,
      longitude,
      maxDistance = 10000,
      type,
      services,
      openNow,
      wardId,
      affordability,
      accessibility,
    } = body;

    const supabase = createServerClient();

    // Use the stored procedure for complex PostGIS queries
    if (latitude != null && longitude != null) {
      const { data, error } = await supabase.rpc('search_facilities', {
        lat: latitude,
        lon: longitude,
        max_distance_meters: maxDistance,
        facility_types: type ? [type] : null,
        required_services: services ?? null,
        open_now: openNow ?? false,
        lang,
      });

      if (error) throw error;
      return NextResponse.json({ success: true, data: data ?? [] });
    }

    // Fallback: simple table query when no coordinates provided
    let query = supabase
      .from('facilities')
      .select(
        `id, name_en, name_sw, type, phone, emergency_phone,
         is_24_7, availability, services, accepts_sha, accepts_nhif,
         cost_range, rating_avg, rating_count, verified,
         ward_id, county_id`
      )
      .eq('verified', true);

    if (wardId) query = query.eq('ward_id', wardId);
    if (type) query = query.eq('type', type);
    if (services?.length) query = query.overlaps('services', services);
    if (affordability?.acceptsSHA) query = query.eq('accepts_sha', true);
    if (affordability?.acceptsNHIF) query = query.eq('accepts_nhif', true);
    if (accessibility?.wheelchair) query = query.eq('has_wheelchair_access', true);

    query = query.order('rating_avg', { ascending: false }).limit(50);

    const { data, error } = await query;
    if (error) throw error;

    const facilities = (data ?? []).map((f: any) => ({
      ...f,
      name: lang === 'sw' && f.name_sw ? f.name_sw : f.name_en,
    }));

    return NextResponse.json({ success: true, data: facilities });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Search failed' } },
      { status: 500 }
    );
  }
}
