import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const { latitude, longitude } = await req.json();

    if (latitude == null || longitude == null) {
      return NextResponse.json(
        { success: false, error: { message: 'latitude and longitude are required' } },
        { status: 400 }
      );
    }

    const supabase = createServerClient();

    // Call the stored procedure defined in 001_initial_schema.sql
    const { data, error } = await supabase.rpc('find_nearest_ward', {
      lat: latitude,
      lon: longitude,
    });

    if (error) throw error;

    if (!data || data.length === 0) {
      return NextResponse.json(
        { success: false, error: { message: 'Location not found in Kenya' } },
        { status: 404 }
      );
    }

    const row = data[0];

    return NextResponse.json({
      success: true,
      data: {
        ward: {
          id: row.ward_id,
          name_en: row.ward_name_en,
          name_sw: row.ward_name_sw,
        },
        constituency: {
          id: row.constituency_id,
          name_en: row.constituency_name_en,
        },
        county: {
          id: row.county_id,
          name_en: row.county_name_en,
        },
        coordinates: { latitude, longitude },
        distanceMeters: row.distance_meters,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Reverse geocoding failed' } },
      { status: 500 }
    );
  }
}
