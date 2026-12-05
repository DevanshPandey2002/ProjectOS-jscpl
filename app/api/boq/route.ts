import { type NextRequest, NextResponse } from 'next/server';
import { loadBoqData } from '@/lib/boqDataset';
import { sessionCookie, verifyAccess } from '@/lib/preview-auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const headers = { 'Cache-Control': 'private, no-store' };
  const access = await verifyAccess(request.cookies.get(sessionCookie)?.value);

  if (access === 'unavailable') {
    return NextResponse.json({ error: 'Sign-in service unavailable.' }, { status: 503, headers });
  }
  if (access !== 'allowed') {
    return NextResponse.json({ error: 'Sign in to view BOQ data.' }, { status: 401, headers });
  }

  return NextResponse.json(await loadBoqData(), { headers });
}
