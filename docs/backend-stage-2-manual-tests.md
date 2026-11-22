# Backend stage 2 · Staff access and authorization

Use a Supabase environment with all migrations through
`20261122161436_staff_provisioning.sql` applied. Use fictional records and
separate browser profiles for a non-demo administrator, a patient and two staff
accounts. The administrator's database mapping must have demo switching disabled.

1. Set `NEST_PORTAL_DEMO_ENABLED=false`, start `pnpm dev`, and open
   `http://127.0.0.1:5173/login` or the URL printed in the terminal.
2. In your test Supabase project, create two separate confirmed Auth accounts
   for the test doctors, or use the app's email confirmation flow. Leave them
   without portal mappings. If using app signup, stop at the patient profile
   form. Use the staging Auth dashboard to prepare confirmed test accounts if
   email delivery is unavailable.
3. Sign in as the admin and open **Portal → Staff access → Manage staff**.
   Enter the first doctor's email and name, select **Doctor**, enter a fictional
   credential-check reason (at least 10 characters), and click **Approve staff
   access**. Confirm the roster shows **Active**. Repeat for the second doctor.
4. Try approving the same active account again and an email with no confirmed
   account. Each should show an error and leave the roster unchanged.
5. Submit two fictional assessments from a patient account using the stage-one
   guide. As admin, assign both to Doctor A. Confirm the selector uses approved
   doctors and the admin queue omits detailed answers.
6. Sign in as Doctor A and verify both are visible. Submit a patient-facing
   summary for the first. Sign in as Doctor B in a separate window and verify
   both are absent. Refresh the patient portal and confirm the first summary.
7. As admin, expand **Revoke access for [Doctor A]**, enter a reason, and click
   **Revoke staff access**. Confirm the roster shows **Revoked**, Doctor A
   disappears from the assignment selector, and the unfinished assessment
   returns to **submitted**. Refresh Doctor A's workspace and verify access
   is denied. The reviewed assessment and patient summary should still exist.
8. Assign the unfinished assessment to Doctor B. Verify Doctor B can review it
   and that the patient sees the summary after refreshing.
9. While signed in as the patient, open `/api/staff` directly. Expect HTTP 403.
   Repeat while signed out and expect HTTP 401.

In Supabase, check that `portal_audit_events` has the matching
`staff.approve` and `staff.revoke` events with actor, reason and timestamp.
The migration limits approval to clinician and allied-care roles. Pharmacy
organization and partner verification remain a separate stage.
