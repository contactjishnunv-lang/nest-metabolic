import {
  Activity,
  BriefcaseMedical,
  Dumbbell,
  Leaf,
  Pill,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { roleDescriptions, roleLabels, portalRoles, type PortalRole } from "@/lib/portal/types";
import styles from "@/components/portal/portal-system.module.css";

const icons: Record<PortalRole, typeof ShieldCheck> = {
  admin: ShieldCheck,
  patient: UserRound,
  doctor: BriefcaseMedical,
  "clinical-pharmacist": Pill,
  nutritionist: Leaf,
  "fitness-trainer": Dumbbell,
  pharmacy: Store,
};

export function DemoLogin({ enabled, unassigned = false }: { enabled: boolean; unassigned?: boolean }) {
  return <div className={styles.loginPage}>
    <header className={styles.loginHeader}>
      <Link className={styles.portalWordmark} href="/" aria-label="Nest Metabolic home"><b>Nest</b><span>Metabolic</span></Link>
      <div className={styles.loginAccountActions}>
        <span className={styles.demoMode}><ShieldCheck aria-hidden="true"/> Authenticated demo</span>
        <form action="/auth/signout" method="post"><button type="submit">Sign out</button></form>
      </div>
    </header>
    <main className={styles.loginMain} id="portal-content">
      <section className={styles.loginIntro}>
        <span><Activity aria-hidden="true"/> Nest care operations</span>
        <h1>Explore the Nest Metabolic Portal</h1>
        <p>Choose a fictional user role to explore how Nest coordinates care.</p>
      </section>
      {!enabled ? <section className={styles.disabledPanel}><ShieldCheck/><div><h2>{unassigned ? "Your account is awaiting access" : "Demo access is disabled"}</h2><p>{unassigned ? "You are signed in. Contact the project owner to assign your patient or professional workspace." : "The demonstration is unavailable in this environment."}</p></div></section> : <div className={styles.roleGrid}>
        {portalRoles.map((role) => {
          const Icon = icons[role];
          return <article className={styles.roleCard} key={role}>
            <span className={styles.roleIcon}><Icon aria-hidden="true"/></span>
            <div><h2>{roleLabels[role]}</h2><p>{roleDescriptions[role]}</p></div>
            <form action="/api/portal/demo-session" method="post">
              <input type="hidden" name="role" value={role}/>
              <button type="submit">Enter demo <span aria-hidden="true">→</span></button>
            </form>
          </article>;
        })}
      </div>}
      <p className={styles.loginSafety}><ShieldCheck aria-hidden="true"/><span><b>Demo environment</b> No real patient records, medicine orders, payments, uploads, emails or text messages.</span></p>
    </main>
  </div>;
}
