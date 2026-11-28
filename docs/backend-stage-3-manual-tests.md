# Backend stage 3 · Level 2 private medical documents

Use a staging Supabase project with the migrations through
`20261128124411_private_medical_documents.sql`. Keep demo role switching
disabled. Use fictional files only during development.

## Staging configuration

- Set `SUPABASE_MEDICAL_DOCUMENTS_SERVER_KEY` to a server-only Supabase
  secret or service-role key for the same project. The Storage bucket and
  metadata writes use this privileged client. Session-scoped requests use
  the existing publishable key and database read policies.
- Set `MEDICAL_DOCUMENT_SCANNER_URL` to an approved HTTPS scanning service
  that accepts a bearer token from `MEDICAL_DOCUMENT_SCANNER_TOKEN`. The
  server sends the file bytes and detected MIME type. A successful
  response must contain `{"verdict":"clean"}` or
  `{"verdict":"infected"}`. HTTP errors, redirects, timeouts and any
  other verdict block uploads. Use a scanner approved to process medical
  files, with request-body retention and logging disabled.
- Configure both secrets in the server environment. Start with `pnpm dev`
  and use the local URL printed by the server. Confirm the
  `nest-medical-documents` bucket is private.

## Local Windows scanner

For development, run ClamAV with current signatures and configure its daemon
to listen on `127.0.0.1:3310` with a stream limit of at least 4 MB. Set
`MEDICAL_DOCUMENT_SCANNER_URL=http://127.0.0.1:5188/scan` and a random
`MEDICAL_DOCUMENT_SCANNER_TOKEN` of at least 32 bytes in `.env.local`.
With the ClamAV daemon running, run:

```powershell
node --env-file=.env.local scripts/local-medical-document-scanner.mjs
```

Keep the daemon and adapter running while testing. The adapter streams the
file to ClamAV on the same machine. The loopback HTTP URL is enabled only in
development, and a missing or failed scan blocks upload. Staging and
production require an HTTPS scanner endpoint.

## Manual UI tests

1. Sign in as a fictional patient and submit an assessment with **I don't
   have laboratory reports**. Check that the submission succeeds.
2. In the patient portal, open **My assessments → Manage medical documents**
   on that assessment. Choose a harmless fictional PDF as a **Lab report**.
   First try submitting without the consent checkbox, then accept and upload.
   The file should appear in the list. Click it and verify the download.
3. Repeat with a fictional PNG or JPEG and select **Prescription**. Reload
   the page, reopen the document list, and verify both files are present.
4. Try an oversized file and a text file renamed to `.pdf`. Each should
   show an error and leave the list unchanged. In staging, use the
   scanner's harmless test signature or test endpoint to verify the
   infected and unavailable responses also leave the list unchanged.
5. Open the admin portal and assign the assessment to Doctor A. Verify the
   admin assessment queue has no document controls. Sign in as Doctor A,
   open the assigned assessment and download the report. Doctor A has no
   upload button.
6. Copy the app download link and open it as Patient B, Doctor B and the
   admin in separate browser profiles. Expect HTTP 404. Signed out,
   expect HTTP 401. A direct public Storage URL must also fail.
7. Reassign the assessment or revoke Doctor A. Refresh and check that the
   saved download link no longer works for Doctor A.
8. In Supabase, confirm that successful uploads and authorized downloads
   produced rows in `portal_medical_document_access`.

Medical documents are attached to an assessment. Uploading a prescription
does not create a pharmacy request. Establish the retention schedule and
cleanup procedure before enabling uploads for real patients. In particular,
an ambiguous failure between the Storage upload and the metadata write may
leave a private object with no matching document ID. Reconcile old objects
against metadata before removing any through the Storage API.
