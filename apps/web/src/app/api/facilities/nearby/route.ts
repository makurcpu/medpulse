import { NextRequest, NextResponse } from 'next/server';
import { POST as searchFacilities } from '../search/route';

// Reuse the search route logic with simplified params
export async function POST(req: NextRequest) {
  try {
    const { latitude, longitude, maxDistance = 5000 } = await req.json();

    if (latitude == null || longitude == null) {
      return NextResponse.json(
        { success: false, error: { message: 'latitude and longitude are required' } },
        { status: 400 }
      );
    }

    const searchReq = new Request(`${req.nextUrl.origin}/api/facilities/search`, {
      method: 'POST',
      headers: req.headers,
      body: JSON.stringify({ latitude, longitude, maxDistance }),
    });

    return searchFacilities(new NextRequest(searchReq));
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Failed' } },
      { status: 500 }
    );
  }
}
