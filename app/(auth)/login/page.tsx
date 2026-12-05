import { authSettings } from '@/lib/preview-auth';
import SignInForm from './SignInForm';

export const dynamic = 'force-dynamic';

export default async function Login({ searchParams }: {
  searchParams: Promise<{ status?: string }>;
}) {
  const enabled = Boolean(authSettings());
  const { status } = await searchParams;

  return (
    <main className="login kriyarth-entry">
      <section className="authcard" aria-labelledby="workspace-title">
        <div className="authbrand">
          <span className="kriyarth-mark" aria-hidden="true">K</span>
          <div>
            <div className="brandname">Kriyarth ERP</div>
            <div className="companyname">Engineering workspace</div>
          </div>
        </div>
        <div className="authbody">
          <h1 id="workspace-title">Sign in</h1>
          <p className="muted">Use an account approved for the Kriyarth preview.</p>
          {!enabled && <p role="status">Preview sign-in is awaiting its staging Supabase configuration.</p>}
          {enabled && status === 'temporarily-unavailable' && <p role="status">Sign-in is temporarily unavailable. Try again shortly.</p>}
          <SignInForm enabled={enabled} />
        </div>
      </section>
    </main>
  );
}
