# Supabase portal storage

Current onboarding/intake behavior and UI tests are documented in
[Backend stage 1](backend-stage-1-manual-tests.md). New confirmed accounts can now
create their own patient profiles. Normal workspaces use `portal_live_snapshot`,
which excludes fixture patients and unregistered professionals. The legacy demo
workflow described below requires explicit demo mode and an approved demo account.

Supabase Postgres is the active portal database. Authentication uses the same
Supabase project. No portal request imports Node SQLite, opens a local database,
or falls back to seeded memory when the database is unavailable.

## Tables

The original care entity tables are: `portal_users`, `portal_patients`,
`portal_assignments`, `portal_appointments`, `portal_pharmacist_reviews`,
`portal_consents`, `portal_questionnaire_submissions`, `portal_consultations`,
`portal_referrals`, `portal_nutrition_plans`, `portal_fitness_plans`,
`portal_prescription_requests`, `portal_quotations`, `portal_memberships`,
`portal_service_payments`, `portal_safety_escalations` and `portal_audit_events`.

The onboarding/intake stage adds four typed tables: `portal_patient_profiles`,
`portal_assessments`, `portal_assessment_consents` and `portal_assessment_reviews`.

Each record is a separate row, with an ID, typed JSONB `data` payload,
stable ordering and update timestamp. Generated patient/professional/request
columns have indexed foreign keys. This preserves the existing UI contracts
without storing the complete application state in one JSON document.
The payloads are prototype schemas; production clinical records need more
field-level constraints, clinical versioning and retention controls.

`portal_meta` holds the monotonically increasing revision and synthetic-demo flag.
`portal_accounts` links an Auth UUID to an approved portal user.
`nest_private.portal_seed` contains fictional reset fixtures.

## Access boundary

- Tables have RLS enabled, explicit deny policies and no direct client grants.
- A signed-in account can read only its own access mapping.
- The public `portal_session`, `portal_snapshot` and `portal_mutate` RPC wrappers
  are security invoker functions, executable only by authenticated callers.
- Their three private entrypoints use security definer deliberately to access
  locked tables. They validate `auth.uid()` against an active database-managed
  account before reading records. Internal helpers are not client-executable.
- Snapshot filtering and note redaction happen in Postgres, before the data leaves
  Supabase. Mutation permissions are checked there as well as input validation
  in the Next.js route.
- Care mutations lock the revision row, update the affected entity rows and append
  an audit event in one transaction. Failed changes roll back together.
- Demo reset restores fictional workflow rows and preserves account mappings and
  audit history. It requires a provisioned demo administrator.
- No service-role key or Supabase secret key is required in the app.

Role selection cookies are requests, not authority. Ordinary accounts cannot
change their assigned role by editing a cookie or calling RPC directly.
Demo role switching requires an explicit account permission and a demo database;
the app also requires demo mode to be enabled.

## Fresh database setup

Apply all SQL files in `supabase/migrations/` in version order using your
Supabase migration workflow. The connected project already has these migrations.
Then run `supabase/seed.sql` for fictional fixtures. It does not overwrite
existing records and does not create Auth accounts.

After the intended user signs up, provision their access in a trusted SQL session.
Replace the email and portal user ID with the intended account and identity:

```sql
insert into public.portal_accounts
  (auth_user_id, portal_user_id, can_switch_demo_roles)
select id, 'usr-patient-01', false
from auth.users
where email = 'approved-account@example.com';
```

For an approved developer testing all fictional roles, use `usr-admin-01`
and explicitly set `can_switch_demo_roles=true`. Do not enable role switching
for real patient accounts. New signups otherwise see an awaiting-access page.
Removing/deactivating the mapping blocks subsequent portal database requests.

## Migration performed

The former local database was read once for import. Supabase received its 14
fictional patients, 23 users, 11 appointments and 21 audit events, together with
all reviews, consents, submissions, consultations, referrals, plans, pharmacy
records, memberships and synthetic payment records. The imported revision is 21.
The old ignored local file is retained only as a backup and is never read by the app.

## Verification

`supabase/tests/portal-integration.sql` exercises the full care journey in a
transaction and rolls it back, including unauthorized mutations, patient isolation,
note redaction, input validation, ordinary-account role escalation, anonymous RPC
denial and denial of direct patient-table access.

The HTTP test in `scripts/portal-demo-smoke.mjs` now requires a real signed-in
Supabase cookie; it no longer assumes a role cookie is sufficient authentication.
Use only fictional records when exercising it.

Manual browser check:

1. Start with `pnpm dev`, sign in at `http://localhost:5173/login`.
2. Open `/portal` and choose Patient using the approved demo account.
3. Submit a fictional review or book a fictional consultation.
4. Switch to Administrator and confirm the same record appears.
5. Refresh and confirm the revision and record remain.
6. In Supabase Table Editor, inspect the corresponding entity and audit rows.

The multi-step assessment now saves submissions and consent through `/api/assessments`.
The separate GLP-1 questionnaire remains a non-submitting demonstration. Public booking,
payment and document upload are not activated.

## Production limits

Supabase persistence does not make the prototype ready for real patients.
Real document storage, audited clinical records, consent/legal review, payment
verification, backup/restore exercises, stronger field validation and operational
monitoring remain separate work. The global revision lock deliberately serializes
this small prototype; higher-volume workloads should use narrower entity locks.
