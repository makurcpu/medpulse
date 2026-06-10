import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const lang = (req.headers.get('accept-language') ?? 'sw') as 'sw' | 'en';
    const supabase = createServerClient();

    const { data, error } = await supabase
      .from('facilities')
      .select(
        `*, 
         wards(id, name_en, name_sw),
         counties(id, name_en, name_sw)`
      )
      .eq('id', params.id)
      .single();

    if (error || !data) {
      return NextResponse.json(
        { success: false, error: { message: 'Facility not found' } },
        { status: 404 }
      );
    }

    const facility = {
      ...data,
      name: lang === 'sw' && data.name_sw ? data.name_sw : data.name_en,
    };

    return NextResponse.json({ success: true, data: facility });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Failed to fetch facility' } },
      { status: 500 }
    );
  }
}
