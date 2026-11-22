import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ShieldCheck } from "lucide-react";
import { login, signup } from "@/app/login/actions";
import { safeAuthDestination } from "@/lib/auth-destination";
import styles from "@/components/portal/portal-system.module.css";

export const metadata: Metadata = {
  title: "Sign in to the care portal",
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string; next?: string }>;
}) {
  const { error, message, next } = await searchParams;
  const destination = safeAuthDestination(next);

  return <div className={styles.loginPage}>
    <header className={styles.loginHeader}>
      <Link className={styles.portalWordmark} href="/" aria-label="Nest Metabolic home"><b>Nest</b><span>Metabolic</span></Link>
      <span className={styles.demoMode}><ShieldCheck aria-hidden="true"/> Secure access</span>
    </header>
    <main className={`${styles.loginMain} ${styles.authMain}`} id="portal-content">
      <section className={styles.loginIntro}>
        <span><Activity aria-hidden="true"/> Nest care operations</span>
        <h1>Sign in to your care portal</h1>
        <p>Use your email and password to access protected portal routes.</p>
      </section>
      <section className={styles.authPanel} aria-labelledby="auth-title">
        <div>
          <p className={styles.authKicker}>Supabase Auth</p>
          <h2 id="auth-title">Private, session-based access</h2>
          <p>Your session is stored in secure cookies and verified on the server before protected content is rendered.</p>
        </div>
        <form className={styles.authForm}>
          <input type="hidden" name="next" value={destination}/>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required/>
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" minLength={8} maxLength={72} autoComplete="current-password" required/>
          <Link href="/forgot-password">Forgot password?</Link>
          {error ? <p className={styles.authError} role="alert">{error}</p> : null}
          {message ? <p className={styles.authMessage} role="status">{message}</p> : null}
          <div className={styles.authActions}>
            <button formAction={login}>Sign in</button>
            <button className={styles.authSecondary} formAction={signup}>Create account</button>
          </div>
        </form>
      </section>
      <p className={styles.loginSafety}><ShieldCheck aria-hidden="true"/><span><b>Protected routes</b> Portal pages and APIs require a server-verified Supabase session.</span></p>
    </main>
  </div>;
}
