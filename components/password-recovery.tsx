import Link from "next/link";
import { requestPasswordReset, resetPassword } from "@/app/forgot-password/actions";
import { PasswordSubmit } from "@/components/password-submit";
import styles from "@/components/portal/portal-system.module.css";

export function PasswordRecovery({ reset = false, error, message }: { reset?: boolean; error?: string; message?: string }) {
  const title = reset ? "Choose a new password" : "Forgot your password?";
  return <div className={styles.loginPage}>
    <header className={styles.loginHeader}>
      <Link className={styles.portalWordmark} href="/" aria-label="Nest Metabolic home"><b>Nest</b><span>Metabolic</span></Link>
    </header>
    <main className={`${styles.loginMain} ${styles.authMain}`} id="portal-content">
      <section className={styles.loginIntro}>
        <h1>{title}</h1>
        <p>{reset ? "Set a new password for your Nest Metabolic account." : "Enter your account email and we’ll send you a password reset link."}</p>
      </section>
      <section className={styles.authPanel} aria-label={title}>
        <form className={styles.authForm} action={reset ? resetPassword : requestPasswordReset}>
          {reset ? <>
            <label htmlFor="password">New password</label>
            <input id="password" name="password" type="password" minLength={8} maxLength={72} autoComplete="new-password" required/>
            <label htmlFor="confirmPassword">Confirm new password</label>
            <input id="confirmPassword" name="confirmPassword" type="password" minLength={8} maxLength={72} autoComplete="new-password" required/>
            <p>Use 8–72 characters. Both passwords must match.</p>
          </> : <>
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" required/>
          </>}
          {error ? <p className={styles.authError} role="alert">{error}</p> : null}
          {message ? <p className={styles.authMessage} role="status">{message}</p> : null}
          <div className={styles.authActions}><PasswordSubmit reset={reset}/></div>
          <Link href="/login">Back to sign in</Link>
          {reset ? <Link href="/forgot-password">Request another reset link</Link> : null}
        </form>
      </section>
    </main>
  </div>;
}
