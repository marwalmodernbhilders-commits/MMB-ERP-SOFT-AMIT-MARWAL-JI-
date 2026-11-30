# Upgrade notes

The current build keeps the existing SQLite records and API shape while replacing the browser experience with a responsive enterprise ERP shell.

- No login or sign-up flow is present, per the local-workspace requirement.
- The original record categories and relationship fields remain available.
- Dashboard, reports, action center and assistant content are derived from live SQLite records.
- Non-financial records can be edited; deletion requires confirmation and refuses linked records.
- Financial records remain protected from editing through the interface.
- The server remains unauthenticated and local-only; do not expose it without adding authorization, TLS and deployment controls.

