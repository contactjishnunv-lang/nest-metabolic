# Backend stage 6 · Lab orders, results and referrals

Use a staging build with migrations through `20261128124434_portal_lab_orders.sql`
and the private document scanner configured. In separate browser profiles,
prepare an attended booking for fictional Patient A with Doctor A. Sign the
consultation note using the stage 5 guide. Keep Doctor B unassigned.

1. As Doctor A, open **Consultations**, open the signed **Consultation note**
   and select **Open lab orders and referrals**. Enter a fictional **Lab test
   name** and **Lab instructions for the patient**, then click **Issue lab
   order**. Verify it shows **Awaiting report**.
2. Issue a second fictional order and select **Cancel lab order** on it.
   Confirm it shows **Cancelled**.
3. Choose **Nutrition**, **Fitness**, or **Pharmacist review** under **Referral
   service**. Enter fictional instructions, then choose **Save referral
   recommendation**. As Patient A, open **My appointments → View consultation
   summary → Open lab orders and referrals**. Verify both order statuses
   and the referral recommendation are visible.
4. Upload a fictional PDF as a **Lab report** under **My assessments →
   Manage medical documents** on the assessment for the attended visit.
   Also upload a fictional **Prescription**. Back on the consultation, choose
   **Load available reports**. The report should be selectable. The
   prescription should be absent.
5. On the open order, choose the PDF and click **Submit lab report**. Verify
   the order changes to **Awaiting review**. Refresh as Doctor A and choose
   **Download submitted report**. Verify it matches the sample PDF.
6. If Doctor A was never assigned to review the underlying assessment, try
   opening the download link of an unrelated file from that assessment. Expect
   HTTP 404. Try the submitted report's link as Doctor B, an unrelated
   patient, or Admin and expect HTTP 404.
7. As Doctor A, enter a fictional **Patient-facing result summary**, select
   **Request follow-up**, then click **Publish result review**. Refresh as
   Patient A and confirm **Reviewed**, the exact summary, and **Follow-up
   requested** are shown.
8. Revoke Doctor A. Confirm they can no longer open the report link and that
   Patient A still sees the published review. Signed out, requests to
   `/api/consultation-orders` must return HTTP 401.

Lab orders, reviews and follow-up flags are recorded in the portal. Contact the
lab separately. The referral handoff test below does not require document uploads.

## Internal referral handoff

Use a test environment that includes
`20261212180356_consultation_referral_handoffs.sql`. Prepare the signed
consultation from step 1, an Admin and two active nutritionist accounts.

1. As Doctor A, open **Consultations → Consultation note → Open lab orders
   and referrals**. Choose **Nutrition**, enter fictional instructions, tick
   **Send to Admin for assignment and share these instructions with the
   assigned professional**, and click **Save referral recommendation**.
2. As Admin, open **Referrals → Load referrals**. Confirm the card shows the
   patient, service and **Awaiting assignment**. The referral instructions
   should be absent. Select the first nutritionist under **Professional** and
   click **Assign referral**. Expect **Assigned** and the professional's name.
3. As the first nutritionist, open **Referrals → Load referrals**. Verify the
   instructions are visible. In a separate session as the second nutritionist,
   open the same page and verify this referral is absent.
4. Before acknowledgment, sign in as Admin, choose the second nutritionist,
   and click **Reassign referral**. Refresh referrals in both staff sessions.
   The first nutritionist should lose access and the second should see the
   instructions.
5. As the second nutritionist, click **Acknowledge referral** and then
   **Refresh referrals**. Confirm **Acknowledged** persists. Refresh as Admin
   and verify the card has no reassignment control.
6. As Patient A, open **Referrals → Load referrals**. Verify **Acknowledged**
   and the instructions. Repeat as an unrelated patient and verify the referral
   is absent.
7. Save another recommendation with the sharing checkbox cleared. Verify
   Patient A can read it from the consultation summary and it stays out of
   the Admin assignment queue.

Assignment routes referrals to staff accounts within the portal.
