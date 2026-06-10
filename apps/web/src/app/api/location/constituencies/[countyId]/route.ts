import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export const revalidate = 86400;

export async function GET(
  req: NextRequest,
  { params }: { params: { countyId: string } }
) {
  const countyId = parseInt(params.countyId, 10);
  if (isNaN(countyId)) {
    return NextResponse.json(
      { success: false, error: { message: 'Invalid county ID' } },
      { status: 400 }
    );
  }

  try {
    const lang = (req.headers.get('accept-language') ?? 'sw') as 'sw' | 'en';
    const supabase = createServerClient();

    const { data, error } = await supabase
      .from('constituencies')
      .select('id, county_id, code, name_en, name_sw')
      .eq('county_id', countyId)
      .order('name_en');

    if (error) throw error;

    const constituencies = (data ?? []).map((c) => ({
      ...c,
      name: lang === 'sw' && c.name_sw ? c.name_sw : c.name_en,
    }));

    return NextResponse.json({ success: true, data: constituencies });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Failed to fetch constituencies' } },
      { status: 500 }
    );
  }
}
