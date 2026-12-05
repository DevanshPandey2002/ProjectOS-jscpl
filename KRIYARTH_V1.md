# Kriyarth ERP prototype

The first change introduces the Kriyarth design system on the existing engineering workspace. Start the repository with `npm install` and `npm run dev`, then open `/login` and sign in with a staging account approved for the preview. The original root redirect, route URLs, calculations, datasets, and storage keys remain in place.

## Preview sign-in setup

Configure these server-side variables in a local `.env.local` or the Vercel **Preview** environment for `kriyarth-v1`.

- `KRIYARTH_SUPABASE_URL` is the URL of an isolated staging or local Supabase project.
- `KRIYARTH_SUPABASE_PUBLISHABLE_KEY` is its publishable key.

Create a test user with an email and password in that isolated project. An administrator must set `app_metadata.kriyarth_preview_access` to `true` for each authorized reviewer. Public signup is disabled in the app. Keep Vercel Authentication enabled on the preview. Accounts sign in again after at most one hour. Credentials and access tokens stay out of browser JavaScript. Browser-local engineering records retain their existing single-workspace behavior.

Run `npm test` for the mocked Auth checks. Check that a signed-out request to `/dashboard` redirects to `/login` and that `/api/boq` returns 401. With an approved staging user, sign in, load the dashboard, open BOQ, and sign out. Repeat with an unapproved staging user and verify access is denied.

## Code audit

- **Baseline:** `main` at `8bb48c4`. The repository also has a separate `frontend-workspace-redesign` branch with an earlier workspace selector and project scoping prototype. Review its workspace model before adding real project selection.
- **Framework:** Next.js App Router with React and TypeScript. Engineering routes reuse `components/Shell.tsx`. The shell groups the original links, indicates the current page, and keeps labels visible in a scrollable mobile navigation strip. `app/kriyarth.css` scopes the design tokens and frosted surfaces to that shell.
- **Engineering:** Schemes, execution, measurements, RA bills, approvals, and finance use existing routes and data helpers. Some routes share the catch-all route. The packed BOQ dataset is served by an authenticated endpoint. Execution quantities and several finance and engineering records are browser-local. Preserve these flows through an explicit migration and keep legacy bundled data out of the tenant-facing application.
- **Identity:** The preview validates Supabase accounts on the server and requires explicit preview access. Tenant membership, company registration and employee invitations are future work.

## Learn and build

1. **Shell and baseline.** Walk through dashboard, BOQ, schemes, execution, measurements, approvals, and RA bills. Check mobile navigation and keyboard focus. Record representative BOQ totals and carried-through quantities for later regression checks.
2. **Identity and company registration.** In local Supabase, use Auth for identity and server-side session handling. Store platform administrators and active company memberships in database tables. Only a Kriyarth administrator can register a company and designate its first company administrator. A company administrator can invite employees into their own company. The server validates that authority before sending an invite. Store a pending, expiring invitation separately from membership and bind acceptance to the verified recipient. Make retries idempotent and support existing Auth users through the same acceptance flow. [Supabase Auth invite API](https://supabase.com/docs/reference/javascript/auth-admin-inviteuserbyemail)
3. **Tenant isolation.** Put `company_id` on tenant records. Use composite foreign keys for tenant-scoped relationships and enable row-level security on every exposed tenant table. Check current membership on reads and writes, including changed values. Protect storage and server operations with the same scope. Use a publishable browser key and keep privileged keys server-only. Seed two synthetic companies locally and prove both cross-company reads and writes are denied, including direct API calls. [Supabase row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security)
4. **Departments and project hierarchy.** Supply versioned standard department and project templates. Instantiate editable department records and project trees from templates so company admins can change names, types, order, and structure without rewriting the source versions. Use stable node IDs, same-project parent constraints, and transactional cycle checks on tree moves. Model lots, blocks, and schemes as project node types where appropriate, keeping existing IDs and engineering relationships in the migration map.
5. **Hybrid permissions.** Combine tenant roles with explicit department and project assignments and scoped capabilities. Require an active membership and the applicable scope before checking capability. Deny by default and re-evaluate on the server for each operation. Test an employee assigned to one project, reassignment, revoked membership, and a direct request using another project's ID. A project selector will list only authorized projects.
6. **Approval overrides.** Version company defaults by workflow. Allow a scoped override for a specific project and workflow only with explicit override authority. Resolve the active project override first and fall back to the company rule. Snapshot the resolved rule version and steps at submission so later edits leave in-flight approvals consistent. Validate approver authority again when acting and audit every rule and approval change.
7. **Engineering migration.** Use an isolated dataset to map and reconcile legacy BOQ and browser-local records. Validate totals, references, and permissions from BOQ through execution, measurements, RA bills, and approvals. Start with local or disposable staging data and obtain explicit approval before any live migration or production deployment.
