# Marwal Modern Builders — Smart ERP

A Next.js 16 construction-operations workspace for MARWAL MODERN BUILDERS, backed by Neon Postgres and protected by Better Auth email/password sessions. The ERP uses shared company data for approved team members; records and drawing images are stored server-side rather than in browser storage.

## Access and first setup

- `ERP_ADMIN_EMAIL` identifies the administrator. The administrator creates the initial account at `/sign-up`; only that address and administrator-approved team emails can register.
- After signing in, the administrator adds team emails in **Team access**. Members can then create their own password at `/sign-up`. Adding an email does not send an invitation email.
- Every record, image, and team-management API verifies the server-side session and current access. Removing a member revokes API access on the next request.
- Required project environment variables: `DATABASE_URL`, `BETTER_AUTH_SECRET` (at least 32 characters), and `ERP_ADMIN_EMAIL`.

The legacy SQLite database in this checkout contained zero records, images, and audit entries at the Neon cutover, so no local business data was migrated.

## Local development

Use Node.js 22 or newer. Copy `.env.example` to `.env.local` (or use the v0-managed `.env.development.local`) and provide the required values, then install and run the app:

```bash
npm ci
npm run dev
```

The app is available at `http://localhost:3000`. To validate changes:

```bash
npm run typecheck
npm test
npm run build
```

## Included experience

- Responsive operations shell with dashboards, project portfolio, finance, client/site context, reports, notifications, and settings.
- Searchable record tables with status/date filters, sorting, pagination, CSV/Excel-compatible export, detail views, and confirmed deletion.
- Client/project relationship handling, generated references, audit entries, and automatic 14-day client follow-up tasks.
- Invoice balances and payment links, client-wise contract values, receipts, date-filtered transaction history, and due-date schedules.
- Drawing references accept PNG, JPEG, WebP, and GIF files up to 1 MB; uploads are signature-checked, checksum-deduplicated, and stored in Neon.
- Company records are isolated by a server-enforced workspace scope. Access roles are limited to the configured administrator and approved team members.

## Scope

Authentication and persistence are enabled. Email delivery for invitations, double-entry accounting, GST calculations, stock quantities, general document uploads, PDF generation, and external AI credentials are not part of this release. The Business assistant uses available workspace data and indicates when an external provider is unavailable.

## Deployment

Deploy from the connected Vercel project using its existing Neon integration. Ensure the three required environment variables are available in the target Vercel environments; Vercel supplies deployment URLs used by Better Auth for trusted origins. The app sends baseline security headers and uses private, non-cacheable responses for business data.

## Validation

The current checks cover TypeScript, input/date validation, image signatures and filename sanitization, plus a production Next.js build. Browser verification confirmed the sign-in page at desktop and mobile sizes, rejected unauthenticated record access, and confirmed uninvited email registration is blocked. The initial admin sign-in itself still needs to be completed by the administrator.

