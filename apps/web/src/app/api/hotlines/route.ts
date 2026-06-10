import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@/lib/supabase/server';

export const revalidate = 3600; // cache 1 h

export async function GET(req: NextRequest) {
  try {
    const supabase = createServerClient();

    const { data, error } = await supabase
      .from('emergency_hotlines')
      .select('*')
      .order('sort_order');

    if (error) throw error;

    return NextResponse.json({ success: true, data: data ?? [] });
  } catch (err: any) {
    // Return hardcoded fallback so the app still works even if DB is down
    return NextResponse.json({
      success: true,
      data: [
        { id: 1, number: '999',  name_en: 'Kenya Emergency',        name_sw: 'Dharura ya Kenya',        category: 'emergency', sort_order: 1 },
        { id: 2, number: '112',  name_en: 'International Emergency', name_sw: 'Dharura ya Kimataifa',    category: 'emergency', sort_order: 2 },
        { id: 3, number: '1192', name_en: 'Ambulance (NHF)',         name_sw: 'Gari la Wagonjwa',        category: 'ambulance', sort_order: 3 },
        { id: 4, number: '1190', name_en: 'Police Emergency',        name_sw: 'Dharura ya Polisi',       category: 'police',    sort_order: 4 },
        { id: 5, number: '1193', name_en: 'Police Alternative',      name_sw: 'Polisi (Njia Mbadala)',   category: 'police',    sort_order: 5 },
      ],
    });
  }
}
