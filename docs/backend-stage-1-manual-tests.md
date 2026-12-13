# Backend stage 1: manual UI tests

This stage connects individual patient onboarding and assessment intake to Supabase.
Use fictional details while the service remains a development preview.

## Start

1. Run `pnpm dev` in the project folder.
2. Open `http://localhost:5173`.
3. Keep `NEST_PORTAL_DEMO_ENABLED=false`. This is the local default now.
4. Use separate browser profiles/windows for the patient and administrator accounts.
   The existing project-owner account is an administrator; it must not be used as
   the patient account.

For new account email confirmation, Supabase Auth must permit the local callback
`http://localhost:5173/auth/confirm`. Open the confirmation link in the same browser
that started signup. Email delivery/provider configuration is a separate environment
check; the automated test used a temporary preconfirmed test account.

## 1. New patient account and profile

1. Open `/assessment` while signed out.
2. Expected: redirect to the sign-in page, preserving the assessment destination.
3. Follow **New to Nest? Create an account** to `/signup`. Use a test email you
   control and enter different passwords first. **Create account** should return
   a matching-password error on `/signup` and preserve the assessment destination.
4. Enter matching passwords, then choose **Create account**. If email confirmation
   is enabled, the **Check your email** screen should appear. Open the link in the
   same browser, or sign in after confirming. If delivery is unavailable, record
   the email check as blocked and use a preconfirmed fictional account.
5. Expected: a profile form for your account.
6. Enter a fictional name/city, adult age, height, weight and language. Save.
7. Expected: the assessment opens with your age, height and weight prefilled.

Supabase evidence: one new `portal_patient_profiles` row linked to that Auth UUID,
one patient user/account mapping, and one `patient.onboard` audit event. Retrying the
same onboarding does not create a second patient.

## 2. Assessment submission

1. Complete basics, goals, history, both safety questions and lifestyle fields.
2. In Reports, choose whether reports exist. No files can be uploaded at this stage.
3. Review the answers.
4. Try submitting without accepting the notice.
5. Expected: a validation error; no saved assessment.
6. Accept the development-data notice and submit.
7. Expected: “Your assessment is saved”, with a reference ID.
8. Open “View my submission”.

Supabase evidence: one `portal_assessments` row, its
`portal_assessment_consents` row, and an `assessment.submit` audit event.
No payment, appointment, membership credit or clinical approval is created.

## 3. Persistence and dynamic data

1. Refresh the patient portal and sign out/in.
2. Expected: the same reference, entered answers and saved status remain.
3. Expand “Review submitted answers”.
4. Expected: your submitted values, not the shared Anjali/demo patient.
5. Appointments, payments and plans must show empty states when no real records
   for this account exist. They must not be populated from the old fixtures.

## 4. Administrator intake queue

1. In a separate browser, sign in with the project-owner administrator account.
2. Open `/portal`.
3. Expected: the administrator workspace opens directly; no demo-role picker.
4. Find the patient's submission in Assessment intake queue.
5. Expected: name, reference, submission time and status match the patient portal.
   Detailed health answers are not sent to the administrator queue.
6. Under **Patients**, check city, preferred language and recorded consent. A new
   submission shows **Awaiting Admin approval**, and the doctor assignment selector
   is hidden. In the patient browser, confirm this assessment is unavailable for
   booking. Select **Approve intake** in the Admin workspace.
7. Expected: the assessment shows **Intake approved** and the assignment selector
   appears. Reload the patient workspace and open **My appointments** to verify the
   approved assessment can be selected for booking. Existing assessments retain
   their previous access. The approval applies to intake; the doctor still reviews
   the clinical answers.
8. The default patient counts reflect onboarded accounts, not the 14 retained
   fictional fixture patients.

## 5. Assignment and review (requires a registered doctor account)

1. As administrator, choose a registered doctor and assign the assessment.
2. Sign in using that doctor's separately provisioned account.
3. Expected: the assessment is in that doctor's queue; its submitted answers
   and consent version are visible.
4. Enter a fictional patient-facing summary and save.
5. Return to the patient's browser and refresh.
6. Expected: status is reviewed and that exact summary is visible.

If no doctor account has been provisioned, the queue must say so and the selector
must not show seeded fictional doctors. Creating and approving actual staff accounts
is the next backend stage; it is not automatic public signup.

## 6. Access and failure checks

- As the patient, visit `/portal/admin`: it must redirect to the patient's workspace.
- Sign in as a second patient: the first patient's submission must not appear.
- Leave required fields empty or enter an age below 18: saving/submission is blocked.
- Double-click Submit: the control becomes busy/disabled; a network retry with the
  same request ID creates no duplicate record or consent.
- If a request fails, the form must show an error and preserve its current answers.
- Ordinary patient accounts cannot invoke the old fictional payment/booking actions.
- Sign out and reopen `/assessment` or `/portal`: sign-in is required.

## Automated evidence for this stage

- Headless browser against the Next.js parity test server: actual sign-in -> profile form -> assessment -> consent -> API
  response 201 -> saved submission in portal -> refresh persistence; no page errors.
- Supabase: assignment/review hand-off persisted, followed by browser/API readback
  of the reviewed status and exact summary.
- HTTP: patient assignment attempt returned 403; cross-origin onboarding returned 403.
- Repeating a successful HTTP submission returned the same assessment ID with
  `created=false`, rather than adding another record.
- SQL integration tests: duplicate prevention, consent, adult validation, patient
  isolation, reassignment revocation, direct table denial and demo-reset isolation.
- The temporary test account and its records are removed after verification.
- TypeScript, lint and the Next.js production build passed. No real emails,
  payments, bookings or partner orders were sent by these tests.

## Password recovery

1. Start the app with `pnpm dev`, open the local URL printed in the terminal,
   and visit `/login`. Click **Forgot password?**.
2. Enter your Nest account email (admin: `contactjishnunv@gmail.com`) and click
   **Send reset link**. Check your inbox and spam folder.
3. Open the newest link in the same browser that requested it. Keep the local
   server running. You should reach **Choose a new password**.
4. Enter the new password twice (8–72 characters), then click **Save new password**.
   You should return to sign-in with a success message.
5. Sign in with the new password. Check that the old password no longer works.
6. Log out using the profile's **Log out** button. Open `/reset-password` directly:
   it should ask you to request a valid email link. An expired or already-used
   recovery link should also offer another request.
7. On the password form, mismatched passwords must show an error and leave the
   existing password unchanged.

Supabase setup: in **Authentication → URL Configuration → Redirect URLs**, allow
the exact local callback URL, including the query string:
`http://localhost:5173/auth/confirm?next=/reset-password` (replace host and port
with the URL actually used). Add the production callback separately when deploying.
Use the default Supabase recovery email template (`{{ .ConfirmationURL }}`). If
using a custom token-hash template, point it to
`<app-origin>/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password`.
The template must use your app origin, not the Supabase API origin. If email is
not delivered, check the project's Auth email/SMTP settings and sending limits.
Never enter your Supabase dashboard password in the Nest app.

If the form reports the hourly email sending limit, Supabase has rejected the
request with `429 / over_email_send_rate_limit`; no recovery email was sent for
that request. Wait for the quota to reset before retrying. For regular use,
configure a custom SMTP provider in **Authentication → Email → SMTP Settings**
and review **Authentication → Rate Limits**. This requires the provider's SMTP
host, port, username, password and verified sender address. Do not put SMTP
credentials in browser code or disable email verification to bypass the limit.

Automated checks cover link navigation, unauthenticated reset protection and
invalid recovery callbacks. Actual inbox delivery and the complete email-to-new-
password flow require the manual steps above.

## Remaining stages

Live availability/booking, payment collection, medical document storage, laboratory
integration, pharmacy ordering, public GLP-1 review submission and approved clinical
care remain separate stages. Informational content/prices are configured content;
patient records and intake status come from Supabase.
