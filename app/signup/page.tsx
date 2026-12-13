import type { Metadata } from "next";
import Link from "next/link";
import { signup } from "@/app/login/actions";
import { AuthCard } from "@/components/portal/auth-card";
import { AuthSubmit } from "@/components/portal/auth-submit";
import styles from "@/components/portal/portal-system.module.css";
import { safeAuthDestination } from "@/lib/auth-destination";

export const metadata: Metadata = {
  title: "Create a patient account",
  robots: { index: false, follow: false },
};

export default async function SignupPage({ searchParams }: {
  searchParams: Promise<{ error?: string; checkEmail?: string; next?: string }>;
}) {
  const { error, checkEmail, next } = await searchParams;
  const destination = safeAuthDestination(next);
  const login = { pathname: "/login", query: { next: destination } };

  if (checkEmail === "1") return <AuthCard title="Check your email" description="Open the confirmation link in this browser to continue. Check your spam folder if you don’t see it.">
    <p className={styles.authSwitch}>Already confirmed? <Link href={login}>Sign in</Link></p>
  </AuthCard>;

  return <AuthCard title="Create a patient account" description="Confirm your email to continue to your patient profile.">
    <form className={styles.authForm} action={signup}>
      <input type="hidden" name="next" value={destination} />
      <label htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="username" required />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} aria-describedby="password-help" required />
      <p className={styles.authHint} id="password-help">Use 8–72 characters.</p>
      <label htmlFor="confirmPassword">Confirm password</label>
      <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} maxLength={72} required />
      {error && <p className={styles.authError} role="alert">{error}</p>}
      <div className={styles.authActions}><AuthSubmit label="Create account" pendingLabel="Creating account…" /></div>
    </form>
    <p className={styles.authSwitch}>Already have an account? <Link href={login}>Sign in</Link></p>
    <p className={styles.authHint}>Joining as staff? Ask ObeNext operations to send you an invitation.</p>
  </AuthCard>;
}
