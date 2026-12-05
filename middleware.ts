import { NextResponse, type NextRequest } from 'next/server';
import { sessionCookie, verifyAccess } from './lib/preview-auth';

export async function middleware(request: NextRequest) {
  const access = await verifyAccess(request.cookies.get(sessionCookie)?.value);

  if (access === 'allowed') {
    const response = request.nextUrl.pathname === '/'
      ? NextResponse.redirect(new URL('/dashboard', request.url))
      : NextResponse.next();
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }

  const url = new URL('/login', request.url);
  if (access === 'unavailable') url.searchParams.set('status', 'temporarily-unavailable');

  const response = NextResponse.redirect(url);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}

export const config = {
  matcher: ['/((?!login(?:/|$)|signup(?:/|$)|api/boq(?:/|$)|_next/static/|_next/image(?:/|$)|favicon.ico$).*)'],
};
