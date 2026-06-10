import { NextRequest, NextResponse } from 'next/server';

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

    const { default: searchHandler } = await import('../search/route');
    return searchHandler.POST
      ? searchHandler.POST(new NextRequest(searchReq))
      : NextResponse.json({ success: false, error: { message: 'Handler not found' } }, { status: 500 });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: { message: err.message ?? 'Failed' } },
      { status: 500 }
    );
  }
}
