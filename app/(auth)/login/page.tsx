import Link from 'next/link';

export default function Login() {
  return (
    <main className="login kriyarth-entry">
      <section className="authcard" aria-labelledby="workspace-title">
        <div className="authbrand">
          <span className="kriyarth-mark" aria-hidden="true">K</span>
          <div>
            <div className="brandname">Kriyarth ERP</div>
            <div className="companyname">Hetvi Operation and Maintenance Works</div>
          </div>
        </div>
        <div className="authbody">
          <h1 id="workspace-title">Engineering workspace</h1>
          <p className="muted">Explore the existing engineering workflows in the Kriyarth prototype.</p>
          <Link className="btn authsubmit" href="/dashboard">Open workspace</Link>
        </div>
      </section>
    </main>
  );
}
