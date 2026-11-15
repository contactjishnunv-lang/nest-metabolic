# Nest Metabolic portal audit

> Historical prototype milestone. Database and access details are superseded by
> [Supabase portal storage](supabase-portal.md).

## Existing system

- The repository is a Next.js 16 App Router application using React 19, TypeScript, CSS modules and existing shadcn/Base UI primitives.
- The public site already had a fictional patient dashboard at `/portal/dashboard` and a founder operations preview at `/portal/founder`.
- The existing patient dashboard is a client-side demonstration driven by `lib/patient-dashboard-data.ts`. It is not backed by a production patient database.
- `app/chatgpt-auth.ts` provides identity helpers for a dispatch-owned ChatGPT sign-in flow. It does not provide healthcare role membership, relationship-based access control or a production portal session.
- `db/schema.ts` is intentionally empty. `db/index.ts` supports optional Cloudflare D1, but no portal schema or live persistence is configured.
- Existing assessment, GLP-1 review, pricing and prescription-assistance experiences are separate public-site demonstrations. They are not a connected clinical record system.

## Repository safety

- The working tree contained substantial pre-existing user edits.
- A recoverable checkpoint was created before portal work: `stash@{0}: checkpoint before multi-role portal 2026-11-02`.
- The checkpoint was reapplied, and portal work was added without resetting or discarding unrelated changes.

## What was added

- Seven dedicated role views under `/portal/[role]`.
- An isolated, server-gated demo role selector at `/portal`.
- Shared fictional data, role permissions, relationship checks, audit events and connected mutations.
- An isolated SQLite demo store that survives refreshes, role changes and local server restarts.
- A reusable role-aware portal shell with mobile navigation and Nest styling.
- Compatibility behavior for the existing `/portal/dashboard` route. Without a new demo session it continues to render the pre-existing patient dashboard.

## Important gaps before production

- No production portal database, verified healthcare identity provider, document storage or production notification provider exists.
- The local SQLite demo database is intentionally isolated and is not suitable for serverless production hosting.
- No real patient records, prescriptions, uploads, orders, payments, emails or SMS are connected.
- The demo is not represented as compliant with Indian health-data or telemedicine requirements. Dedicated legal, clinical, privacy and security review remains mandatory.
