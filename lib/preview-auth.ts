const localHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
export const sessionCookie = 'kriyarth-access';

export function authSettings() {
  const url = process.env.KRIYARTH_SUPABASE_URL;
  const key = process.env.KRIYARTH_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return null;

  try {
    const endpoint = new URL(url);
    const safeProtocol = endpoint.protocol === 'https:' ||
      (endpoint.protocol === 'http:' && localHosts.has(endpoint.hostname));
    if (!safeProtocol || endpoint.username || endpoint.password || endpoint.pathname !== '/' || endpoint.search || endpoint.hash) return null;
    return { endpoint: endpoint.origin, key };
  } catch {
    return null;
  }
}

async function authRequest(path: string, init: RequestInit = {}) {
  const settings = authSettings();
  if (!settings) return null;

  try {
    const headers = new Headers(init.headers);
    headers.set('apikey', settings.key);
    return await fetch(settings.endpoint + '/auth/v1' + path, {
      ...init,
      headers,
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    return null;
  }
}

async function readJson(response: Response) {
  return response.json().catch(() => null);
}

export async function verifyAccess(token: string | undefined) {
  if (!token) return 'denied';

  const response = await authRequest('/user', { headers: { Authorization: 'Bearer ' + token } });
  if (!response || response.status === 429 || response.status >= 500) return 'unavailable';
  if (!response.ok) return 'denied';

  const user = await readJson(response);
  return user?.id && user?.app_metadata?.kriyarth_preview_access === true ? 'allowed' : 'denied';
}

export async function authenticate(email: string, password: string) {
  const response = await authRequest('/token?grant_type=password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (response?.status === 429) return { status: 'throttled' } as const;
  if (!response || response.status >= 500) return { status: 'unavailable' } as const;
  if (!response.ok) return { status: 'denied' } as const;

  const session = await readJson(response);
  if (typeof session?.access_token !== 'string' || !session.access_token ||
      !Number.isSafeInteger(session.expires_in) || session.expires_in <= 0) {
    return { status: 'unavailable' } as const;
  }

  const access = await verifyAccess(session.access_token);
  if (access !== 'allowed') return { status: access } as const;

  return {
    status: 'allowed',
    token: session.access_token,
    maxAge: Math.min(session.expires_in, 3600),
  } as const;
}

export async function endSession(token: string) {
  await authRequest('/logout?scope=local', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token },
  });
}
