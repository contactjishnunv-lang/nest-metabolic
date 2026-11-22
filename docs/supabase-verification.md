# Supabase migration verification

This records the earlier storage migration. The patient onboarding/assessment
stage has since passed signed-in browser submission, persistence and reviewer
readback checks; see [the stage 1 manual guide](backend-stage-1-manual-tests.md).

The tested story is: an authenticated, provisioned patient starts a fictional care
workflow in the portal; its API calls Supabase; professionals see and update the
same records; a subsequent snapshot reflects the committed result.

## Evidence collected

| Boundary | Result | Evidence |
| --- | --- | --- |
| Existing records imported | Passed | 14 patients, 23 users, 11 appointments, 21 audit events; revision 21 |
| Supabase workflow RPCs | Passed | 19 successful mutations inside a rolled-back test transaction completed review, consultation, referrals, nutrition, fitness, quotation acceptance and delivery |
| Additional workflows | Passed | Rescheduling, appointment completion, escalation, acknowledgement and demo reset tested in a separate rolled-back transaction |
| Atomicity and persistence | Passed in database tests | Fresh snapshots saw each mutation; failures rolled back; revision increased once per successful action |
| Patient isolation | Passed | Patient snapshot contained exactly the mapped patient |
| Account-based roles | Passed | Ordinary mapped patient could not request admin; unprovisioned UUID was denied |
| Anonymous and direct-table access | Passed | Anonymous RPC and authenticated raw patient-table reads were denied |
| Clinical note redaction | Passed | Patient/admin snapshots did not expose professional review notes; patient consultations excluded assessment/plan |
| Reset | Passed | Workflow fixtures restored; audit history retained; revision remained monotonic |
| RLS | Passed | All portal tables have RLS; entity tables have explicit deny policies |
| Login page | Passed | Browser rendered the login form; HTTP GET returned 200 |
| Signed-out portal protection | Passed | /portal returned 307 to /login; /api/portal/state returned 401 |
| TypeScript, lint, Next.js build | Passed | Production build compiled, checked types and generated routes |
| Vinext build | Passed | All five production build stages completed |
| BMI / medicine-cost checks | Passed | Existing calculation verification scripts passed |
| Signed-in browser → API → database write | Pending user sign-in | The browser is at the protected login page; no password or authenticated cookie has been supplied |

Database test changes were rolled back. The imported records and audit history were
preserved. No real payment, medicine order, email or SMS was generated.

## Remaining checks after signing in

1. Open /portal and enter the Patient workspace.
2. Submit a fictional review or consultation through the visible control.
3. Confirm the success message and incremented revision.
4. Switch to Administrator and locate that same newly created record.
5. Refresh and confirm persistence.
6. Query the corresponding Supabase entity and audit rows to match the action.

## Existing project advisory

Supabase's security advisor reports that leaked-password protection is disabled.
The database/function privilege findings were resolved. See
[Supabase password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection)
for the existing Auth setting.

The public assessment and GLP-1 questionnaire still intentionally stop before
submission. They are outside the migrated portal workflow boundary.
