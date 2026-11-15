# Portal verification and production-readiness plan

> Historical prototype milestone. Database and access details are superseded by
> [Supabase portal storage](supabase-portal.md).

## Automated checks

- TypeScript: `node node_modules/typescript/bin/tsc --noEmit`
- Focused lint: portal routes, portal components, portal data and modified public chrome.
- Production build: `node node_modules/next/dist/bin/next build --webpack`
- HTTP smoke checks: role selection, role route protection, snapshot filtering, same-origin validation and authorised mutations.

## Completed verification results

- TypeScript: passed.
- Focused ESLint: passed with no warnings or errors.
- Next.js production build: passed; `/portal`, `/portal/[role]`, `/portal/dashboard` and both portal API routes were emitted as dynamic routes.
- Connected workflow smoke test: passed for pharmacist review completion, doctor consultation completion, nutrition publication, activity-plan publication, fitness safety escalation, patient quotation acceptance and pharmacy fulfilment.
- Connected Care V1 journey: passed for Anjali Nair from patient consent and fictional service payment through administrator assignment, pharmacist summary, doctor referral, nutrition and activity follow-up, pharmacy quote acceptance and delivered fulfilment.
- Persistence: passed after stopping and restarting the local Next.js process; shared revision 21 and all journey records remained available from SQLite.
- Patient isolation: the patient demo snapshot contained exactly one patient.
- Vertical privilege escalation: a patient attempt to complete a doctor consultation returned HTTP 403.
- Direct wrong-role route: a patient request for `/portal/doctor` returned HTTP 307 to `/portal/patient`.
- Responsive visual inspection: desktop role selector, desktop administrator workspace, mobile role selector and mobile patient workspace were captured under `artifacts/portal-system`.

## Role walkthroughs

1. Administrator: enter demo, inspect operational counts, reschedule an appointment, switch to patient or doctor and verify the shared time.
2. Patient: verify only the selected fictional patient is returned, inspect membership and plans, view and accept an issued quotation.
3. Doctor: inspect only assigned charts, complete a draft consultation, verify the patient receives the released summary, acknowledge an assigned escalation.
4. Clinical pharmacist: inspect assigned ₹99 reviews, complete a review, verify there is no prescribing action, confirm the patient summary appears.
5. Nutritionist: publish an assigned draft plan and verify the patient sees it.
6. Fitness trainer: publish a plan, create a safety escalation and verify the assigned doctor receives it.
7. Pharmacy: inspect only requests for the fictional organisation, issue a quotation, advance fulfilment, and confirm unrelated clinical notes are absent.

## Security checks

- Request `/portal/doctor` with a patient role cookie and expect a redirect to `/portal/patient`.
- Submit a doctor mutation as a patient and expect HTTP 403.
- Submit an assigned-professional mutation for another professional’s patient and expect HTTP 403.
- Submit a pharmacy action for another organisation and expect HTTP 404 or 403 without record disclosure.
- Confirm snapshot responses omit unrelated patients and restricted clinical fields.
- Confirm cross-origin mutation requests are rejected.
- Confirm the demo cookie is HttpOnly, SameSite Strict and Secure on HTTPS.
- Confirm demo endpoints return 404 in production unless the isolated demo feature flag is explicitly set.
- Confirm there is no shared password, frontend admin bypass, real payment action, upload handler, email sender or SMS sender.

## Manual responsive checks

- Desktop at 1440 × 900: sidebar, top bar, metrics, queue and activity panels.
- Small laptop at 1024 × 768: two-column metrics, single-column workspace, no clipping.
- Mobile at 390 × 844: off-canvas navigation, stacked records and actions, no horizontal overflow.
- Keyboard: visible focus, role selector, sidebar navigation and action buttons.
- Reduced motion: navigation transitions disabled.

## Known demo limitations

- Data is durable for this isolated local demo through `.data/portal-demo-v1.sqlite`.
- Search is visually represented but intentionally inactive.
- Video, file upload, PDF export, booking payment, medicine payment, notification delivery and real prescription transmission are not connected.
- Some full production modules are represented by scoped queues and status records rather than complete regulated workflows.
- Emergency symptoms must be handled through approved emergency guidance in a real system; an internal escalation is never a substitute.

## Deployment-readiness assessment

The build is suitable for isolated product demonstration after automated and browser verification. It is not ready for real patients, production role switching, prescribing, dispensing, real payments or healthcare document storage. Production activation requires identity, database, secure storage, consent, audit retention, clinical governance, pharmacy integration, privacy, cybersecurity, legal and incident-response approval.
