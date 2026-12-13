import type { ReactNode } from "react";
import styles from "./portal-system.module.css";

export function AuthCard({ title, description, children }: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return <div className={`${styles.loginPage} ${styles.authScreen}`}>
    <section className={styles.authCard} aria-labelledby="auth-title">
      <header className={styles.authCardHeader}>
        <h1 id="auth-title">{title}</h1>
        <p>{description}</p>
      </header>
      {children}
    </section>
  </div>;
}
