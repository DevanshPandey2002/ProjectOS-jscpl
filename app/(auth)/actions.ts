'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { authenticate, endSession, sessionCookie } from '@/lib/preview-auth';

const sessionOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
};

export async function signIn(_previous: string | null, form: FormData): Promise<string | null> {
  const email = form.get('email');
  const password = form.get('password');

  if (typeof email !== 'string' || email.trim().length > 254 || !email.trim() ||
      typeof password !== 'string' || !password.length || password.length > 1024) {
    return 'Enter a valid email and password.';
  }

  const result = await authenticate(email.trim(), password);
  if (result.status === 'throttled') return 'Too many sign-in attempts. Try again shortly.';
  if (result.status === 'unavailable') return 'Sign-in is temporarily unavailable. Try again shortly.';
  if (result.status !== 'allowed') return 'Could not sign in. Check your credentials and preview access.';

  const jar = await cookies();
  jar.set(sessionCookie, result.token, { ...sessionOptions, maxAge: result.maxAge });
  redirect('/dashboard');
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  if (token) await endSession(token);
  jar.set(sessionCookie, '', { ...sessionOptions, maxAge: 0 });
  redirect('/login');
}
