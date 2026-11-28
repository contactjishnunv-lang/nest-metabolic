# Backend stage 4 · Level 3 appointment scheduling

Use a staging Supabase project with all migrations through
`20261128124417_portal_scheduling.sql`. Turn off demo role switching. Prepare
one approved doctor, a second doctor, a non-demo admin and two fictional
onboarded patients with saved assessments in separate browser profiles. Start the app with `pnpm dev`.

1. As the first doctor, open **Appointments**. Enter a future time on the hour
   or half hour in IST and click **Publish availability**. Confirm it appears
   under **Your upcoming slots**. Repeat with the same time and verify that
   only one slot appears.
2. As both patients, open **My appointments** and select a saved assessment and that slot. Accept the
   scheduling notice and click **Book appointment** in both browsers without
   refreshing. Exactly one should get a booking. The other should see a
   conflict and should see no slot after **Refresh schedule**.
3. Reload the winning patient's workspace and reopen **My appointments**. The
   booking should persist. The first doctor and admin should see the same
   booking. The losing patient and the second doctor should see no details.
4. As the winning patient, click **Cancel appointment**. Confirm it appears as
   cancelled. Refresh as the other patient and book the newly available slot.
5. As the first doctor, try recording attendance before the appointment ends.
   The controls should be unavailable. After its end, refresh the schedule,
   click **Mark attended** or **Mark no-show**, and verify patient and admin
   views show the same result.
6. Publish another future slot, then click **Withdraw slot** before a patient
   reserves it. Refresh a patient workspace and confirm it is no longer listed.
7. While signed out, open `/api/scheduling` and expect HTTP 401. Check the
   scheduling audit table for the successful state transitions from the test.

Bookings here reserve 30-minute development slots. Clinical records and video
visits are separate work. Payment and membership changes are deferred.
