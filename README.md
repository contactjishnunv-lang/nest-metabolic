# Nest Metabolic

Metabolic care website and role-based care portal. Supabase handles authentication
and persistent portal records. Individual patient onboarding, assessment submission,
consent and reviewer queues now save user-entered information. The service remains
a development preview; payments, laboratory integrations and clinical document uploads are not live.

## Local development

Install Node.js 22.13+ and pnpm 11.25.0, then:

```powershell
git clone https://github.com/contactjishnunv-lang/nest-metabolic.git
cd nest-metabolic
pnpm install --frozen-lockfile
Copy-Item .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
in `.env.local`. Keep `NEST_PORTAL_DEMO_ENABLED=false` for the normal dynamic portal.
Use `true` only when explicitly testing retained fictional demo workflows.
Never commit environment files or share account passwords.

```powershell
pnpm dev
```

Open http://localhost:5173. Sign in at `/login`, then open `/portal`.
New confirmed accounts complete `/onboarding` to create their own patient profile and
account mapping. Staff roles require administrative provisioning; public signup cannot
grant a professional role. The default portal filters out the retained demo fixture data.
Only explicitly approved demo accounts in explicit demo mode can switch fictional roles.

Manual tests for the first backend stage:
[Patient onboarding and assessments](docs/backend-stage-1-manual-tests.md).

## Database

The active database is Supabase Postgres; the app has no SQLite or D1 fallback.
See [Supabase setup and access](docs/supabase-portal.md) for table names, migrations,
fixture seeding, account provisioning and verification.

- `supabase/migrations/`: versioned schema, RPC functions and access policies.
- `supabase/seed.sql`: fictional baseline records for a fresh database; never overwrites existing rows.
- `supabase/tests/portal-integration.sql`: transactional workflow and authorization tests; all changes roll back.
- `lib/supabase/database.types.ts`: generated database types.
- `lib/portal/demo-store.ts`: server-only Supabase RPC adapter.

Older files under `docs/` describe earlier prototype milestones. The Supabase
document above is the current database reference.

## Checks

```powershell
pnpm typecheck
pnpm lint
pnpm test:intake
pnpm build
pnpm build:next
node scripts/verify-bmi.mjs
node scripts/verify-medicine-costs.mjs
```

`pnpm typecheck` regenerates Next.js route types before checking.
`pnpm build` checks the original Vinext runtime. `pnpm build:next` checks the
Next.js production build configured for Vercel and fetches Google Fonts at build time.

The authenticated HTTP smoke test uses a provisioned test account's Supabase cookie
header through the temporary `NEST_TEST_AUTH_COOKIE` environment variable:

```powershell
pnpm test:portal --verify-only
```

Omitting `--verify-only` resets and exercises the fictional workflow records.
Do not run it against real patient data. Never commit cookie values.

## Hosting

Vercel builds with Next.js via `vercel.json`. Configure the same Supabase public
environment variables in the deployment. Records persist in Supabase across server
restarts and serverless instances. There is no patient database file to deploy.

The original Sites/Vinext preview tooling remains under `build/` and `scripts/`.
Its optional ChatGPT sign-in helpers are unrelated to the Supabase care portal.
