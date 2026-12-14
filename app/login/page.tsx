import type { Metadata } from "next";
import Link from "next/link";
import { login } from "@/app/login/actions";
import { AuthCard } from "@/components/portal/auth-card";
import { AuthSubmit } from "@/components/portal/auth-submit";
import styles from "@/components/portal/portal-system.module.css";
import { safeAuthDestination } from "@/lib/auth-destination";

export const metadata: Metadata = {
  title: "Sign in to the care portal",
  robots: { index: false, follow: false },
};

export default async function LoginPage({ searchParams }: {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
}) {
  const { error, message, next } = await searchParams;
  const destination = safeAuthDestination(next);

  return <AuthCard title="Sign in" description="Access your ObeNext care portal.">
    <form className={styles.authForm} action={login}>
      <input type="hidden" name="next" value={destination} />
      <label htmlFor="email">Email address</label>
      <input id="email" name="email" type="email" autoComplete="username" required />
      <label htmlFor="password">Password</label>
      <input id="password" name="password" type="password" autoComplete="current-password" minLength={8} maxLength={72} required />
      <Link className={styles.authHelp} href="/forgot-password">Forgot password?</Link>
      {error && <p className={styles.authError} role="alert">{error}</p>}
      {message && <p className={styles.authMessage} role="status">{message}</p>}
      <div className={styles.authActions}><AuthSubmit label="Sign in" pendingLabel="Signing in…" /></div>
    </form>
    <p className={styles.authSwitch}>New to ObeNext? <Link href={{ pathname: "/signup", query: { next: destination } }}>Create an account</Link></p>
  </AuthCard>;
}
