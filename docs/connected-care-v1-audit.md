# Nest Connected Care Demo V1 audit

> Historical prototype milestone. Database and access details are superseded by
> [Supabase portal storage](supabase-portal.md).

## Recoverable checkpoint

- Created and reapplied `stash@{0}: checkpoint before connected care demo v1 2026-11-03` before implementation edits.
- Existing public-site changes and the original `/portal/dashboard` remain in place.

## Design and architecture read

- Mode: preserve the existing Nest portal rather than redesign it.
- Audience: fictional patients, operations staff and assigned healthcare professionals in a regulated-care demonstration.
- Design dials: variance 3, motion 2, density 5. The current teal, ivory, blue-gray, typography, spacing and accessible control language are retained.
- The requested taste skill is intended primarily for marketing surfaces, not dashboards. Its accessibility, interaction-state and consistency checks were applied without replacing the portal design system.

## Implementation matrix

| Capability | Before this milestone | V1 implementation |
| --- | --- | --- |
| Seven role routes | Implemented | Preserved |
| Shared state | Process memory only | SQLite-backed server state |
| Refresh and role switch | Survived while process lived | Survives refresh, role switch and sign-out |
| Server restart | Reset all changes | Persists through local restart |
| ₹99 review | Completion only | Consent, questionnaire, payment record, admin assignment, review and patient summary |
| ₹499 consultation | Completion only | Patient booking, payment record, doctor note, referrals and patient summary |
| Nutrition and activity | Publish only | Referral, draft, publish and follow-up |
| Prescription assistance | Quote and status only | Patient request, pharmacy verification, quote, acceptance and fulfilment |
| Administrator visibility | Scheduling and counts | Service/payment/status visibility with clinical fields redacted |
| Demo reset | Missing | Administrator-only reset |
| Cross-role test | Partial smoke test | Full Anjali Nair connected journey plus access-control checks |

## Persistence choice

- Uses Node's built-in SQLite driver, so no new dependency is required.
- The isolated local database lives at `.data/portal-demo-v1.sqlite` and is ignored by Git.
- `NEST_PORTAL_DATA_PATH` can point automated tests at a disposable database.
- The store uses a transaction for each mutation and persists the complete versioned demo state as one JSON document in SQLite. This is appropriate for the isolated single-process demo, not a production clinical database design.

## Production boundary

This milestone remains fictional and local. It does not connect real identity, payments, prescriptions, notifications, documents, pharmacy inventory or patient data. A production deployment needs a managed database, migrations, verified identity, encryption and key management, consent governance, immutable audit retention, backups, monitoring, clinical review, privacy review and incident response.
