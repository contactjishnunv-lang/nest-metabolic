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

Orders and reviews are recorded in the portal. Labs are not contacted by this
workflow. Referral recommendations appear to the patient and do not route to
another provider yet. Follow-up flags appear in the portal. Automated
notifications and urgent escalation delivery require a separate integration.
