import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export const revalidate = 86400;

export async function GET(
  req: NextRequest,
  { params }: { params: { constituencyId: string } }
) {
  const constituencyId = parseInt(params.constituencyId, 10);
  if (isNaN(constituencyId)) {
    return NextResponse.json(
      { success: false, error: { message: 'Invalid constituency ID' } },
      { status: 400 }
    );
  }

  try {
    const lang = (req.headers.get('accept-language') ?? 'sw') as 'sw' | 'en';
    const supabase = createServerClient();

    const { data, error } = await supabase
      .from('wards')
      .select('id, constituency_id, county_id, code, name_en, name_sw, population')
      .eq('constituency_id', constituencyId)
      .order('name_en');

    if (error) throw error;

    const wards = (data ?? []).map((w) => ({
      ...w,
      name: lang === 'sw' && w.name_sw ? w.name_sw : w.name_en,
    }));

    return NextResponse.json({ success: true, data: wards });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Failed to fetch wards' } },
      { status: 500 }
    );
  }
}
