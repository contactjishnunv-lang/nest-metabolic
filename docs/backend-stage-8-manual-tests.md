# Backend stage 8 · Know Your Numbers saved results

Requirements §9: signed-in people can save Know Your Numbers results with explicit
consent, see a dated trend, and delete one entry or everything.

## What was added

- Migration `supabase/migrations/20261213180000_know_your_numbers_saved_results.sql`
  - `public.kyn_results`: one row per person per assessment date (saving the same date again replaces it).
    Stores the entered measurements only, plus `thresholds_version`, `consent_version` and `consented_at`.
    Adults (18+) only; `on delete cascade` from `auth.users`.
  - RLS enabled and **no direct grants**. Access only through `public.kyn_saved_results(p_action, p_payload)`
    → `nest_private.kyn_saved_results`, which always filters on `auth.uid()`.
    Actions: `list`, `save`, `delete`, `delete-all`. Maximum 400 dated entries per person.
  - Consent: `save` is refused unless `consentVersion = 'kyn-save-v1'` (the privacy notice version shown in the UI,
    `KYN_SAVE_NOTICE_VERSION` in `lib/know-your-numbers/saved.ts`). If the notice wording changes materially,
    bump the version in both places in a new migration.
- Database test `supabase/tests/kyn-results-integration.sql`.
- API `app/api/know-your-numbers/results/route.ts` (GET list, POST save/delete/delete-all; same-origin JSON only).
- UI: "Save and track your results" card under adult results (panel and page) and the
  "Your saved results" trend, table and delete controls on `/know-your-numbers`.

## Apply (staging first)

1. Review the SQL, then apply with your normal Supabase migration workflow, e.g.
   `supabase db push` against the **staging** project, or paste into the SQL editor.
2. Run the database test as the database owner (it rolls back and leaves no data):
   `psql "$STAGING_DB_URL" -f supabase/tests/kyn-results-integration.sql`
   Expected last line: `PASS: Know Your Numbers saved results …`
3. Run the security advisor in the Supabase dashboard and confirm no new warnings for `kyn_results`.
4. Only then apply to production (project `fmyplonuziignivbdrtj`) and confirm `supabase migration list` matches Git.

## Manual UI tests

Use the fictional tester accounts in `.env.portal-test-logins.local`. Never use real patient data.

1. **Signed out:** open `/know-your-numbers`, enter age 40, Male, 172 cm, 78 kg.
   The save card says "Sign in to save…" with Sign in / Create an account. "Your saved results" asks you to sign in.
2. **Sign in** with Patient A via "Sign in to save". You return to `/know-your-numbers`.
3. **Consent:** the privacy notice is shown; "Save results" is disabled until the consent box is ticked.
4. **Save:** tick consent, keep today's date, save. Expect "Saved for <date>…". The trend shows one point and
   "Save again on another date to see your trend."
5. **Trend:** change the date to 30 days ago, weight 80, waist 95, save. Switch between Weight, BMI, Waist and
   Waist-to-height; the BMI chart shows the 23 and 25 lines, the waist chart shows the 90 cm cut-off.
6. **Same date replaces:** save again for today with weight 77.5. The table still has two rows; today shows 77.5.
7. **Future date:** pick tomorrow (type it in if the picker blocks it). The button stays disabled; the API also refuses.
8. **Under 18:** set age 17. No save card appears (children's results are not saved).
9. **Isolation:** sign out, sign in as Patient B. "Your saved results" is empty.
10. **Delete one:** as Patient A, Delete → Confirm on one row. It disappears.
11. **Delete all:** "Delete all my saved results" → "Yes, permanently delete everything". The list is empty.
12. **Panel:** open the floating "Know your numbers" button on the homepage while signed in; the save card works
    there too and "View your saved results and trend" opens the page section.

## Before real patients use it

- Legal review of the privacy notice text in `lib/know-your-numbers/copy.en.ts` (`save.notice`) and of the
  `/privacy` page, which still has placeholder entity details (DPDP Act 2023).
- Decide whether clinicians should ever see these entries. Today they cannot.
