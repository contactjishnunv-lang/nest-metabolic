# Backend stage 5 · Consultation notes and follow-up

Use staging with migrations through `20261128124424_portal_consultation_notes.sql`.
Turn off demo role switching. Use a fictional attended booking for Patient A
with Doctor A. In the booking UI, Doctor A can mark attendance after the
30-minute slot ends. Use separate browser profiles for the patient, both
doctors, and Admin.

1. As Doctor A, open **Consultations**, find the attended booking and select
   **Open consultation note**. Enter a fictional **Clinical note** and a
   different **Patient-facing summary**. Try entering a follow-up date by
   itself. Saving should ask for both a date and instructions.
2. Enter a date after the visit and fictional follow-up instructions. Select
   **Save draft**. Reopen the booking and confirm all four fields persist.
3. As Patient A, open **My appointments → View consultation summary** on that
   booking. The app should say the summary has not been published.
4. Open the same draft in two Doctor A tabs. Save a change in the first tab.
   In the second tab, try to save or sign the older revision. Expect a conflict.
   Use **Discard local edits and reload** to load the saved version.
5. In the doctor view, edit the draft and verify the sign button is disabled
   until you save. Select **Save draft**, then **Sign and publish summary**.
   Verify the signed timestamp is displayed and the editor is gone.
6. As Patient A, select **Check for a summary** or reopen the booking. Verify
   the exact summary, recommended date and instructions are visible. The
   private clinical note must stay hidden. Use **My appointments** to book
   an available follow-up slot if desired.
7. Copy the booking ID from the note request in browser developer tools. Use
   `/api/consultation-notes?booking=<booking-id>` as Patient B, Doctor B, or
   Admin. Expect HTTP 403. Signed out, expect HTTP 401. An appointment marked
   **No-show** must have no note action.
8. Revoke Doctor A as Admin and retry the doctor's note request. Expect HTTP 403.
   Patient A should still be able to read the signed summary. In staging,
   confirm the note audit has the draft saves and one signature event.

Signing records the clinician account, revision and timestamp in the portal.
The recommended date is guidance for a separate booking. Referrals, lab orders,
video visits, messaging and payment are separate stages.
