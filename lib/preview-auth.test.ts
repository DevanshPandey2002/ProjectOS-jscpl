import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { authenticate, verifyAccess } from './preview-auth';

beforeEach(() => {
  vi.stubEnv('KRIYARTH_SUPABASE_URL', 'https://staging.example.com');
  vi.stubEnv('KRIYARTH_SUPABASE_PUBLISHABLE_KEY', 'mock-publishable-key');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('preview authentication', () => {
  it('exchanges credentials and verifies access against Supabase', async () => {
    const request = vi.fn()
      .mockResolvedValueOnce(Response.json({ access_token: 'mock-token', expires_in: 7200 }))
      .mockResolvedValueOnce(Response.json({ id: 'tester', app_metadata: { kriyarth_preview_access: true } }));
    vi.stubGlobal('fetch', request);

    await expect(authenticate('tester@example.com', 'test-password')).resolves.toEqual({
      status: 'allowed', token: 'mock-token', maxAge: 3600,
    });
    expect(request.mock.calls[0][0]).toBe('https://staging.example.com/auth/v1/token?grant_type=password');
    expect(request.mock.calls[1][0]).toBe('https://staging.example.com/auth/v1/user');
    expect(request.mock.calls[1][1].headers.get('Authorization')).toBe('Bearer mock-token');
  });

  it('ignores user-editable flags and denies missing or rejected tokens', async () => {
    const request = vi.fn()
      .mockResolvedValueOnce(Response.json({ id: 'tester', user_metadata: { kriyarth_preview_access: true } }))
      .mockResolvedValueOnce(new Response(null, { status: 401 }));
    vi.stubGlobal('fetch', request);

    await expect(verifyAccess(undefined)).resolves.toBe('denied');
    await expect(verifyAccess('mock-token')).resolves.toBe('denied');
    await expect(verifyAccess('rejected-token')).resolves.toBe('denied');
    expect(request).toHaveBeenCalledTimes(2);
  });

  it('fails closed when staging configuration is missing', async () => {
    vi.stubEnv('KRIYARTH_SUPABASE_PUBLISHABLE_KEY', undefined);
    const request = vi.fn();
    vi.stubGlobal('fetch', request);

    await expect(authenticate('tester@example.com', 'test-password')).resolves.toEqual({ status: 'unavailable' });
    expect(request).not.toHaveBeenCalled();
  });

  it('handles throttled login and a provider outage', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response(null, { status: 429 }))
      .mockRejectedValueOnce(new Error('Provider unavailable')));

    await expect(authenticate('tester@example.com', 'test-password')).resolves.toEqual({ status: 'throttled' });
    await expect(verifyAccess('mock-token')).resolves.toBe('unavailable');
  });
});
