import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { config, middleware } from './middleware';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('workspace route protection', () => {
  it('covers the workspace but leaves login and the separately guarded BOQ endpoint reachable', () => {
    const matches = (url: string) => unstable_doesMiddlewareMatch({ config, nextConfig: {}, url });
    for (const path of ['/', '/dashboard', '/schemes', '/boq', '/execution', '/admin/users', '/login-example']) {
      expect(matches(path), path).toBe(true);
    }
    for (const path of ['/login', '/signup', '/api/boq', '/_next/static/chunks/main.js']) {
      expect(matches(path), path).toBe(false);
    }
  });

  it('redirects unsigned requests and lets an approved session through', async () => {
    const guest = await middleware(new NextRequest('https://preview.example.com/dashboard'));
    expect(guest.headers.get('location')).toBe('https://preview.example.com/login');

    vi.stubEnv('KRIYARTH_SUPABASE_URL', 'https://staging.example.com');
    vi.stubEnv('KRIYARTH_SUPABASE_PUBLISHABLE_KEY', 'mock-publishable-key');
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      Response.json({ id: 'tester', app_metadata: { kriyarth_preview_access: true } }),
    ));
    const request = new NextRequest('https://preview.example.com/dashboard', {
      headers: { cookie: 'kriyarth-access=mock-token' },
    });
    const approved = await middleware(request);
    expect(approved.headers.get('x-middleware-next')).toBe('1');
    expect(approved.headers.get('cache-control')).toContain('no-store');
  });
});
