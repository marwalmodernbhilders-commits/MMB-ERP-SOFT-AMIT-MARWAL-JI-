# Marwal Modern Builders - Smart ERP

Premium local construction operations workspace for MARWAL MODERN BUILDERS. It runs on Node.js 22.13+ with the built-in SQLite driver and has no external package dependencies.

## Run

Run `SETUP.bat`, then `START.bat`, and open `http://localhost:3000`. No login or sign-up is required. Keep the server terminal open. To use another port in PowerShell, set `$env:PORT='3001'` before starting `node server.js`.

This is an unauthenticated local workspace. Do not expose it to the internet. Back up `erp.sqlite` only while the server is stopped.

## Included experience

- Premium responsive shell with a consistent light-blue and white design system, collapsible navigation, mobile drawer, touch-friendly controls, safe-area spacing, keyboard shortcuts, command palette and toast feedback.
- 15 visible work modules covering projects, finance and operations. Existing Clients and Sites records remain in SQLite for compatibility, but their standalone screens and create-form choices are removed.
- Live dashboard KPIs, trend comparisons, cash movement chart, action center, project portfolio, recent activity and latest-record table.
- Reports & analytics, Business assistant with data-backed local insights, Notifications and Settings views.
- Reusable record tables with search, status/date filters, sorting, pagination, column selection, CSV/Excel-compatible exports, detail views, non-financial editing and confirmed deletion.
- Reports & analytics includes client-wise lifetime contract value, confirmed receipts, contract balance, invoice balance, date-filtered transaction history and a due-date schedule. Payments can link to invoices so invoice balances reflect posted receipts; unlinked payments remain visible as unallocated receipts.
- Drawing records accept multiple PNG, JPG, WebP or GIF reference images up to 1 MB each. Images are stored with the local SQLite database, checksum-deduplicated per drawing and available from the drawing detail view.
- Cards and records can be reordered within their current tab. Custom order is saved in browser storage, with touch-friendly drag handles and keyboard reordering for table rows.
- SQLite relationships, generated references and audit entries are preserved; dashboard values are calculated from stored records rather than mock data.
- Projects are the only place to enter a Client Name; the Projects list and details show it alongside the Project Name. The app matches names without regard to case or repeated whitespace, reuses the existing client record when possible, and creates one linked client record and follow-up only for a new name. Other record forms connect through Projects without separate Client or Site choices, and existing links are retained when editing.
- Creating a client atomically creates one linked follow-up task due 14 days later. The generated task has a stable unique reference, appears in the Tasks module and feeds the existing reminders; editing a client does not create another follow-up.
- Open workspace tabs refresh record data every 15 seconds (and when returning to a visible tab), while pausing background refresh during an open editor.

## Deliberate boundaries

The app remains a local prototype with direct workspace access. Authentication, sign-up, backend role enforcement, double-entry accounting, GST calculations, stock quantities, general document uploads, PDF generation and external AI credentials are not enabled. The Business assistant reports live local data and clearly shows when an external AI provider is unavailable. Review security, TLS, authorization, backups and accounting controls before production deployment.

## Validation

`npm.cmd run build` runs Node syntax checks for the server and browser bundle. `npm.cmd test` validates the public records API, persistence, search, duplicate references, invoice/payment links and drawing-image limits/deduplication. The redesigned shell was also checked in a live browser at desktop and mobile widths, including client reports, due balances, drawing-image previews, record reordering, navigation and responsive behavior.

