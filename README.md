# Marwal Modern Builders - Smart ERP

Premium local construction operations workspace for MARWAL MODERN BUILDERS. It runs on Node.js 22.13+ with the built-in SQLite driver and has no external package dependencies.

## Run

Run `SETUP.bat`, then `START.bat`, and open `http://localhost:3000`. No login or sign-up is required. Keep the server terminal open. To use another port in PowerShell, set `$env:PORT='3001'` before starting `node server.js`.

This is an unauthenticated local workspace. Do not expose it to the internet. Back up `erp.sqlite` only while the server is stopped.

## Included experience

- Premium responsive shell with deep-navy/gold design system, light/dark theme, collapsible navigation, mobile drawer, keyboard shortcuts, command palette and toast feedback.
- All 17 existing record categories: Clients, Projects, Sites, Payments, Expenses, Invoices, Quotations, Tasks, Site Visits, Materials, Employees, Labour, Contractors, Suppliers, Purchases, Daily Progress and Drawings.
- Live dashboard KPIs, trend comparisons, cash movement chart, action center, project portfolio, recent activity and latest-record table.
- Reports & analytics, Business assistant with data-backed local insights, Notifications and Settings views.
- Reusable record tables with search, status/date filters, sorting, pagination, column selection, CSV/Excel-compatible exports, detail views, non-financial editing and confirmed deletion.
- SQLite relationships, generated references and audit entries are preserved; dashboard values are calculated from stored records rather than mock data.

## Deliberate boundaries

The app remains a local prototype with direct workspace access. Authentication, sign-up, backend role enforcement, double-entry accounting, GST calculations, stock quantities, file uploads, PDF generation and external AI credentials are not enabled. The Business assistant reports live local data and clearly shows when an external AI provider is unavailable. Review security, TLS, authorization, backups and accounting controls before production deployment.

## Validation

`npm.cmd run build` runs Node syntax checks for the server and browser bundle. `npm.cmd test` validates the public records API, persistence, search and duplicate-reference behavior. The redesigned shell was also checked in a live browser at desktop and 390px mobile widths, including navigation, record creation, delete confirmation, Reports, command palette and mobile drawer behavior.

