import type { Metadata } from "next";
import Link from "next/link";
import { AuthCard } from "@/components/portal/auth-card";
import { AuthSubmit } from "@/components/portal/auth-submit";
import styles from "@/components/portal/portal-system.module.css";
import { createClient } from "@/lib/supabase/server";
import { openStaffInvitation, setStaffPassword } from "./actions";

export const metadata: Metadata = {
  title: "Accept staff invitation",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function StaffInvitePage({ searchParams }: {
  searchParams: Promise<{ token_hash?: string; error?: string }>;
}) {
  const { token_hash: token, error } = await searchParams;

  if (typeof token === "string" && /^[a-zA-Z0-9_-]{32,256}$/.test(token)) {
    return <AuthCard title="Accept staff invitation" description="Continue to set up your ObeNext staff account.">
      <form className={styles.authForm} action={openStaffInvitation}>
        <input type="hidden" name="token" value={token} />
        <div className={styles.authActions}><AuthSubmit label="Accept invitation" pendingLabel="Checking invitation…" /></div>
      </form>
    </AuthCard>;
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const invitation = user && !token ? await supabase.rpc("portal_accept_staff_invite") : null;

  if (!invitation?.data) return <AuthCard title="Staff invitation" description="Open the invitation from ObeNext in your email. If the link has expired, contact ObeNext operations.">
    {(error || invitation?.error) && <p className={styles.authError} role="alert">{error || "We could not check your invitation. Try again shortly."}</p>}
    <p className={styles.authSwitch}><Link href="/login">Back to sign in</Link></p>
  </AuthCard>;

  return <AuthCard title="Set your staff password" description="Choose a password to activate your staff access.">
    <form className={styles.authForm} action={setStaffPassword}>
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} aria-describedby="password-help" required />
      <p className={styles.authHint} id="password-help">Use 8–72 characters.</p>
      <label htmlFor="confirmPassword">Confirm password</label>
      <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
      {error && <p className={styles.authError} role="alert">{error}</p>}
      <div className={styles.authActions}><AuthSubmit label="Set password and open portal" pendingLabel="Activating access…" /></div>
    </form>
  </AuthCard>;
}
