import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export const revalidate = 86400; // cache for 24 h on Vercel

export async function GET(req: NextRequest) {
  try {
    const lang = (req.headers.get('accept-language') ?? 'sw') as 'sw' | 'en';
    const supabase = createServerClient();

    const { data, error } = await supabase
      .from('counties')
      .select('id, code, name_en, name_sw')
      .order('code');

    if (error) throw error;

    // Normalise so the client always gets a `name` field matching the language
    const counties = (data ?? []).map((c) => ({
      ...c,
      name: lang === 'sw' && c.name_sw ? c.name_sw : c.name_en,
    }));

    return NextResponse.json({ success: true, data: counties });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Failed to fetch counties' } },
      { status: 500 }
    );
  }
}
