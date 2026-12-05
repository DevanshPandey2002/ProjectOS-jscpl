'use client';

import { useActionState } from 'react';
import { signIn } from '../actions';

export default function SignInForm({ enabled }: { enabled: boolean }) {
  const [error, action, pending] = useActionState(signIn, null);

  return (
    <form action={action}>
      <fieldset className="kriyarth-credentials" disabled={!enabled || pending}>
        <label className="field">
          Email
          <input className="input" type="email" name="email" autoComplete="username" maxLength={254} required />
        </label>
        <label className="field">
          Password
          <input className="input" type="password" name="password" autoComplete="current-password" maxLength={1024} required />
        </label>
        <button className="btn authsubmit" type="submit">{pending ? 'Signing in…' : 'Sign in'}</button>
      </fieldset>
      {error && <p className="kriyarth-auth-error" role="alert">{error}</p>}
    </form>
  );
}
