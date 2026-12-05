'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from '@/app/(auth)/actions';

const navigation = [
  {
    label: 'Workspace',
    icon: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
    links: [['Dashboard', '/dashboard'], ['Projects', '/projects']],
  },
  {
    label: 'Engineering',
    icon: 'M3 21V8l9-5 9 5v13z M9 21v-7h6v7',
    links: [
      ['Lots & Blocks', '/lots'], ['Schemes', '/schemes'], ['BOQ & Reconciliation', '/boq'],
      ['Execution', '/execution'], ['Measurements', '/measurements'], ['RA Bills', '/bills'],
    ],
  },
  {
    label: 'Finance & approvals',
    icon: 'M3 5h18v14H3z M3 9h18 M7 15h4',
    links: [
      ['Pending Approval', '/pending-approval'], ['Purchases', '/purchases'],
      ['Expenses', '/expenses'], ['Payments', '/payments'], ['Project Finance', '/finance'],
      ['Reports', '/reports'],
    ],
  },
  {
    label: 'Administration',
    icon: 'M12 22s7-3 7-10V5l-7-3-7 3v7c0 7 7 10 7 10z M9 12l2 2 4-4',
    links: [
      ['Documents', '/documents'], ['Issues', '/issues'],
      ['Users & Roles', '/admin/users'], ['Audit Log', '/audit'],
    ],
  },
];

export default function Shell({ children, role }: { children: React.ReactNode; role?: string }) {
  const pathname = usePathname();

  return (
    <div className="shell kriyarth-shell">
      <a className="kriyarth-skip" href="#workspace-content">Skip to content</a>
      <aside className="side kriyarth-sidebar">
        <Link className="kriyarth-brand" href="/dashboard">
          <span className="kriyarth-mark" aria-hidden="true">K</span>
          <span>Kriyarth <small>ERP</small></span>
        </Link>
        <nav className="nav kriyarth-nav" aria-label="Workspace navigation">
          {navigation.map(({ label, icon, links }) => (
            <div className="kriyarth-nav-group" key={label}>
              <div className="kriyarth-nav-label">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={icon} />
                </svg>
                {label}
              </div>
              {links.map(([name, href]) => {
                const active = pathname === href || pathname.startsWith(href + '/');

                return (
                  <Link key={href} href={href} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
                    {name}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>
      <main className="main kriyarth-main" id="workspace-content" tabIndex={-1}>
        <header className="top kriyarth-top">
          <div>
            <strong>Engineering workspace</strong>
            <div className="muted kriyarth-context">Hetvi Operation and Maintenance Works</div>
          </div>
          <div className="kriyarth-session">
            <span className="badge">Prototype</span>
            {role && <span className="kriyarth-role">{role}</span>}
            <form action={signOut}>
              <button className="btn secondary" type="submit">Sign out</button>
            </form>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}
