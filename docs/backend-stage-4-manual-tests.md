# Backend stage 4 · Level 3 appointment scheduling

Use a staging Supabase project with all migrations through
`20261212171805_assign_assessment_on_booking.sql`. Turn off demo role switching. Prepare
one approved doctor, a second doctor, a non-demo admin and two fictional
onboarded patients with saved assessments in separate browser profiles. Start the app with `pnpm dev`.
When testing with the Admin intake approval migration installed, approve each new
assessment under **Admin → Patients** before using it for booking.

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

## Automatic reviewer assignment

1. As Patient A, submit a fresh fictional assessment. Open **My appointments**,
   select that assessment and Doctor A's availability, accept the notice that
   mentions assessment review, and select **Book appointment**.
2. Return to **Overview** or **My health records** without reloading. Expect
   the assessment to show **assigned**. As Doctor A, reload **Assigned
   patients** and find the assessment reference. As Admin, open **Patients**
   and verify **Assign reviewer** shows Doctor A. **Appointments** should show
   Doctor A as the consulting doctor, with a single doctor label.
3. For a different fictional assessment, assign Doctor B via **Admin →
   Patients**. As that patient, book Doctor A. Under **Admin → Appointments**,
   expect **Consulting doctor · Doctor A** and **Assessment reviewer · Doctor B**.
   Return to **Patients** and verify the saved reviewer is still Doctor B.
4. As Doctor B, complete the review. Book another slot with Doctor A for the
   same assessment. Expect the assessment to stay reviewed with its summary
   intact. Cancel a future booking and verify its assessment reviewer stays
   assigned. Admin can change the reviewer before the review is completed.
5. Refresh each profile. Check the `assessment.auto-assign` audit entry for the
   first booking. A duplicate booking request must leave a single assignment
   and audit entry. Existing bookings keep their current assignments.

The updated booking screen submits `scheduling-preview-v2` consent. Bookings
from older clients with the original notice can still be made, with reviewer
assignment handled by Admin.

Bookings here reserve 30-minute development slots. Clinical records and video
visits are separate work. Payment and membership changes are deferred.
