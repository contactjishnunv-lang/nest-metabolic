# Backend stage 2 · Staff access and authorization

Use a Supabase environment with all migrations through
`20261122161436_staff_provisioning.sql` applied. Use fictional records and
separate browser profiles for a non-demo administrator, a patient and two staff
accounts. The administrator's database mapping must have demo switching disabled.

1. Set `NEST_PORTAL_DEMO_ENABLED=false`, start `pnpm dev`, and open
   `http://127.0.0.1:5173/login` or the URL printed in the terminal.
2. In your test Supabase project, create two separate confirmed Auth accounts
   for the test doctors, or use the app's email confirmation flow. Leave them
   without portal mappings. If using app signup, each doctor chooses their own
   email and password at `/signup`, confirms the email, and stops at the patient
   profile form. Admin approval grants the role to that email. Use the staging
   Auth dashboard to prepare confirmed test accounts if
   email delivery is unavailable.
3. Sign in as the admin and open **Portal → Professionals → Staff access → Manage staff →
   Approve existing account**.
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

## Admin invitations

Apply `20261212171721_staff_invitations.sql` to the test project. In the app's
server environment set `SUPABASE_STAFF_INVITES_SERVER_KEY` to a secret key for
that project and `STAFF_INVITE_APP_ORIGIN` to the environment's exact origin
(for example `http://127.0.0.1:5173` when running `pnpm dev`). In Supabase
**Authentication → URL Configuration**, allow that origin plus `/staff-invite`.
The recipient must be able to reach the configured origin in their browser.

In Supabase **Authentication → Email → Invite user**, use the following link
for the invitation email. Configure custom SMTP for delivery to doctors outside
the Supabase project team. Confirm delivery to a controlled test inbox first.

```html
<p>You have been invited to join the Nest staff portal.</p>
<p><a href="{{ .RedirectTo }}?token_hash={{ .TokenHash }}">Set up your staff account</a></p>
```

1. As an authorized non-demo Admin, open **Professionals → Staff access → Manage staff → Invite
   staff**. Enter a fresh test inbox, fictional name, **Doctor**, and a reason of
   at least 10 characters. Select **Send invitation**. Expect **Invitation sent**
   and **Awaiting acceptance**. The doctor should be absent from the active roster
   and assessment reviewer selector until setup finishes.
2. Send a second invitation to the same inbox before accepting. Expect a
   duplicate message and one pending row. For an already confirmed email, use
   **Approve existing account** and the original approval instructions above.
3. Open the invitation in a separate signed-out browser profile. Choose
   **Accept invitation**. Open `/staff-invite` in another signed-out browser
   without the link and verify there is no password form there.
4. Enter different passwords and choose **Set password and open portal**. Expect
   a validation message and no staff access. Enter matching passwords and retry.
   Expect the **Doctor** workspace without a patient profile step. Log out and
   sign in again with the same email and password.
5. Refresh the Admin portal. The doctor should appear as **Active** in the roster,
   be selectable for an assessment assignment, and no longer appear under
   **View pending invitations**.
6. Invite a second disposable address, then select **Cancel invitation** before
   acceptance. Opening the old email link must never grant the staff role. In a
   patient profile, open `/api/staff/invitations` and expect HTTP 403. Signed out,
   expect HTTP 401.
7. If delivery reports a sending limit or no email arrives, record delivery as
   blocked. Existing confirmed accounts can still be approved using the separate
   form. An accepted link that has already confirmed the email can use that
   route if a new invitation is needed. Cancel any incomplete pending row first.
8. With Staff access open, select **Patients** and then **Appointments**. Expect
   Staff access to be hidden in both, the assessment queue to appear under Patients,
   and the schedule to appear under Appointments. Return to **Professionals** and
   verify the open Staff access panel is still available.
