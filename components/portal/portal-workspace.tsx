"use client";

import { useState } from "react";
import Link from "next/link";
import { CARE_PLAN_SUPPORT } from "@/lib/care-plans";
import {
  Activity,
  AlertTriangle,
  Bell,
  BookOpenText,
  BriefcaseMedical,
  CalendarDays,
  ChartNoAxesCombined,
  Check,
  ClipboardList,
  CreditCard,
  Dumbbell,
  FileText,
  LayoutDashboard,
  Leaf,
  Menu,
  PackageCheck,
  Pill,
  Search,
  ShieldCheck,
  Store,
  Users,
  X,
} from "lucide-react";
import { roleLabels, type PortalRole, type PortalSnapshot } from "@/lib/portal/types";
import type { PortalMutation } from "@/lib/portal/mutations";
import styles from "@/components/portal/portal-system.module.css";
import { AssessmentInbox } from "@/components/portal/assessment-inbox";
import { StaffManagement } from "@/components/portal/staff-management";
import { AppointmentSchedule } from "@/components/portal/appointment-schedule";
import { NotificationInbox } from "@/components/portal/notification-inbox";
import { ReferralHandoffPanel } from "@/components/portal/referral-handoffs";
import type { Notification } from "@/lib/portal/notifications";

type NavItem = { id: string; label: string; icon: typeof Activity };

const roleNavigation: Record<PortalRole, NavItem[]> = {
  admin: [
    { id: "dashboard", label: "Operations overview", icon: LayoutDashboard },
    { id: "patients", label: "Patients", icon: Users },
    { id: "appointments", label: "Appointments", icon: CalendarDays },
    { id: "professionals", label: "Professionals", icon: BriefcaseMedical },
    { id: "memberships", label: "Memberships", icon: CreditCard },
    { id: "quality", label: "Quality and audit", icon: ShieldCheck },
  ],
  patient: [
    { id: "dashboard", label: "Overview", icon: LayoutDashboard },
    { id: "appointments", label: "My appointments", icon: CalendarDays },
    { id: "care", label: "My care plan", icon: ClipboardList },
    { id: "records", label: "My health records", icon: FileText },
    { id: "progress", label: "My progress", icon: ChartNoAxesCombined },
    { id: "membership", label: "My membership", icon: CreditCard },
    { id: "prescription", label: "Prescription assistance", icon: Pill },
  ],
  doctor: [
    { id: "dashboard", label: "Clinical overview", icon: LayoutDashboard },
    { id: "appointments", label: "Appointments", icon: CalendarDays },
    { id: "patients", label: "Assigned patients", icon: Users },
    { id: "consultations", label: "Consultations", icon: BookOpenText },
    { id: "reports", label: "Reports and records", icon: FileText },
    { id: "escalations", label: "Escalations", icon: AlertTriangle },
  ],
  "clinical-pharmacist": [
    { id: "dashboard", label: "Review overview", icon: LayoutDashboard },
    { id: "reviews", label: "₹99 review queue", icon: ClipboardList },
    { id: "medications", label: "Medication histories", icon: Pill },
    { id: "followups", label: "Follow-ups", icon: CalendarDays },
    { id: "escalations", label: "Clinical escalations", icon: AlertTriangle },
  ],
  nutritionist: [
    { id: "dashboard", label: "Nutrition overview", icon: LayoutDashboard },
    { id: "patients", label: "Assigned patients", icon: Users },
    { id: "assessments", label: "Assessments", icon: ClipboardList },
    { id: "plans", label: "Nutrition plans", icon: Leaf },
    { id: "followups", label: "Follow-ups", icon: CalendarDays },
  ],
  "fitness-trainer": [
    { id: "dashboard", label: "Activity overview", icon: LayoutDashboard },
    { id: "patients", label: "Assigned clients", icon: Users },
    { id: "assessments", label: "Fitness assessments", icon: ClipboardList },
    { id: "plans", label: "Activity plans", icon: Dumbbell },
    { id: "safety", label: "Safety concerns", icon: AlertTriangle },
  ],
  pharmacy: [
    { id: "dashboard", label: "Pharmacy overview", icon: LayoutDashboard },
    { id: "verification", label: "Verification queue", icon: FileText },
    { id: "quotations", label: "Quotations", icon: CreditCard },
    { id: "fulfilment", label: "Dispensing and delivery", icon: PackageCheck },
    { id: "incidents", label: "Incidents and returns", icon: AlertTriangle },
  ],
};

const referralModes = {
  admin: "admin",
  patient: "patient",
  "clinical-pharmacist": "provider",
  nutritionist: "provider",
  "fitness-trainer": "provider",
} as const satisfies Partial<Record<PortalRole, "admin" | "patient" | "provider">>;

const referralTab = { id: "referrals", label: "Referrals", icon: ClipboardList };

export function PortalWorkspace({ initialSnapshot }: { initialSnapshot: PortalSnapshot }) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [activeSection, setActiveSection] = useState("dashboard");
  const [notificationTarget, setNotificationTarget] = useState<Notification | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const role = snapshot.currentUser.role;
  const referralMode = !snapshot.canSwitchDemoRoles && role in referralModes
    ? referralModes[role as keyof typeof referralModes]
    : undefined;
  const navigation = referralMode ? [...roleNavigation[role], referralTab] : roleNavigation[role];
  const activeLabel = navigation.find((item) => item.id === activeSection)?.label ?? navigation[0].label;
  const showIntake = activeSection === "dashboard"
    || (activeSection === "patients" && (role === "admin" || role === "doctor"))
    || (activeSection === "records" && role === "patient")
    || (activeSection === "reports" && role === "doctor");

  const patientName = (patientId: string) => snapshot.patients.find((patient) => patient.id === patientId)?.name ?? "Restricted patient";

  async function perform(mutation: PortalMutation, success: string) {
    setBusy(mutation.action);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch("/api/portal/state", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(mutation) });
      const payload = await response.json() as PortalSnapshot | { error?: string };
      if (!response.ok) throw new Error("error" in payload ? payload.error : "The demo action could not be completed.");
      setSnapshot(payload as PortalSnapshot);
      setMessage(success);
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : "The demo action could not be completed.");
    } finally {
      setBusy(null);
    }
  }

  async function changeRole(nextRole: PortalRole) {
    setBusy("role.switch");
    setError(null);
    try {
      const response = await fetch("/api/portal/demo-session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ role: nextRole }) });
      const payload = await response.json() as { destination?: string; error?: string };
      if (!response.ok || !payload.destination) throw new Error(payload.error ?? "The workspace could not be opened.");
      window.location.assign(payload.destination);
    } catch (roleError) {
      setError(roleError instanceof Error ? roleError.message : "The workspace could not be opened.");
      setBusy(null);
    }
  }

  const selectSection = (id: string) => {
    setActiveSection(id);
    setNotificationTarget(null);
    setMobileNavOpen(false);
    setMessage(null);
    setError(null);
  };

  return <div className={styles.portalApp}>
    <header className={styles.appTopbar}>
      <button className={styles.mobileMenu} type="button" onClick={() => setMobileNavOpen((open) => !open)} aria-expanded={mobileNavOpen} aria-controls="portal-navigation">
        {mobileNavOpen ? <X/> : <Menu/>}<span className={styles.srOnly}>Toggle portal navigation</span>
      </button>
      {snapshot.canSwitchDemoRoles ? <div className={styles.searchBox}><Search aria-hidden="true"/><span>Demo workspace</span></div> : <div className={styles.searchBox}><ShieldCheck aria-hidden="true"/><span>Protected account workspace</span></div>}
      <div className={styles.topbarActions}>
        {snapshot.canSwitchDemoRoles && <button type="button" aria-label="Demo notifications"><Bell/></button>}
        {!snapshot.canSwitchDemoRoles && (role === "patient" || role === "doctor") && <NotificationInbox onOpen={item => {
          selectSection(role === "doctor" && item.kind === "lab-report-submitted" ? "consultations" : "appointments");
          setNotificationTarget(item);
        }}/>}
        <div className={styles.identity}><span>{initials(snapshot.currentUser.name)}</span><div><b>{snapshot.currentUser.name}</b><small>{roleLabels[role]}</small></div><form action="/auth/signout" method="post"><button className={styles.profileLogout} type="submit" aria-label="Log out of your account">Log out</button></form></div>
      </div>
    </header>

    <aside id="portal-navigation" className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ""}`}>
      <Link className={styles.portalWordmark} href="/" aria-label="ObeNext home"><b>ObeNext</b></Link>
      <div className={styles.demoBadge}><ShieldCheck/><span><b>{snapshot.canSwitchDemoRoles ? "Demo mode" : "Account workspace"}</b><small>{snapshot.canSwitchDemoRoles ? "Synthetic records only" : "Your authorized records"}</small></span></div>
      <nav aria-label={`${roleLabels[role]} portal navigation`}>
        {navigation.map(({ id, label, icon: Icon }) => <button key={id} type="button" className={activeSection === id ? styles.activeNav : ""} aria-current={activeSection === id ? "page" : undefined} onClick={() => selectSection(id)}>
          <Icon aria-hidden="true"/><span>{label}</span>
        </button>)}
      </nav>
      {snapshot.canSwitchDemoRoles && <div className={styles.roleSwitcher}>
        <label htmlFor="demo-role-select">Switch fictional role</label>
        <select id="demo-role-select" value={role} disabled={!!busy} onChange={(event) => changeRole(event.target.value as PortalRole)}>
          {Object.entries(roleLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>
      </div>}
      <Link className={styles.backLink} href="/portal">Portal home</Link>
    </aside>

    <main className={styles.workspace} id="portal-content">
      <div className={styles.workspaceHeading}>
        <div><p>{roleLabels[role]} workspace</p><h1>{activeSection === "dashboard" ? dashboardTitle(role) : activeLabel}</h1><span>{dashboardIntro(role, activeSection)}</span></div>
        <span className={styles.revision}>Workspace revision {snapshot.revision}</span>
      </div>
      {message && <div className={styles.successMessage} role="status"><Check/>{message}</div>}
      {error && <div className={styles.errorMessage} role="alert"><AlertTriangle/>{error}</div>}
      {role === "admin" && !snapshot.canSwitchDemoRoles && <div hidden={activeSection !== "professionals"}>
        <StaffManagement onUpdated={setSnapshot}/>
      </div>}
      <div hidden={!showIntake}>
        <AssessmentInbox records={snapshot.intakeAssessments} role={role} canApproveIntake={!snapshot.canSwitchDemoRoles} doctors={snapshot.visibleUsers.filter(user=>user.role==="doctor")} onUpdated={(records, revision)=>setSnapshot(current=>({...current,intakeAssessments:records,revision}))}/>
      </div>
      {activeSection === "dashboard"
        ? <RoleDashboard snapshot={snapshot} patientName={patientName} busy={busy} perform={perform}/>
        : activeSection === "referrals" && referralMode
          ? <ReferralHandoffPanel mode={referralMode}/>
        : !snapshot.canSwitchDemoRoles && (
          (activeSection === "appointments" && (role === "patient" || role === "doctor" || role === "admin"))
          || (activeSection === "consultations" && role === "doctor")
        )
          ? <AppointmentSchedule key={notificationTarget?.id ?? activeSection} role={role} assessments={snapshot.intakeAssessments}
            consultationsOnly={activeSection === "consultations"} focusBookingId={notificationTarget?.bookingId}
            onAssessmentBooked={({ id, status, assignedDoctorId, revision }) => setSnapshot(current => revision < current.revision ? current : ({
              ...current, revision,
              intakeAssessments: current.intakeAssessments.map(record => record.id === id ? { ...record, status, assignedDoctorId } : record),
            }))}/>
          : <RoleModule section={activeSection} snapshot={snapshot} patientName={patientName} busy={busy} perform={perform}/>
      }
    </main>
  </div>;
}

function RoleDashboard({ snapshot, patientName, busy, perform }: WorkspaceProps) {
  const role = snapshot.currentUser.role;
  const metrics = dashboardMetrics(snapshot);
  return <>
    <section className={styles.metricStrip} aria-label="Workspace summary">
      {metrics.map((metric) => <article key={metric.label}><span>{metric.label}</span><strong>{metric.value}</strong><small>{metric.note}</small></article>)}
    </section>
    <div className={styles.dashboardGrid}>
      <section className={styles.primaryPanel}>
        <div className={styles.panelHeading}><div><h2>{primaryQueueTitle(role)}</h2><p>{primaryQueueIntro(role)}</p></div><span>{queueCount(snapshot)} items</span></div>
        <QueueContent snapshot={snapshot} patientName={patientName} busy={busy} perform={perform}/>
      </section>
      <aside className={styles.sideStack}>
        <section className={styles.sidePanel}><h2>Scope boundary</h2><ScopeBoundary role={role}/></section>
        <section className={styles.sidePanel}><h2>Recent activity</h2><div className={styles.activityList}>{snapshot.auditEvents.slice(0, 4).map((event) => <p key={event.id}><span>{event.action.replaceAll(".", " ")}</span><small>{new Date(event.at).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}</small></p>)}</div></section>
      </aside>
    </div>
  </>;
}

function RoleModule({ section, snapshot, patientName, busy, perform }: WorkspaceProps & { section: string }) {
  const role = snapshot.currentUser.role;
  const list = moduleRows(section, snapshot, patientName);
  return <section className={styles.modulePanel}>
    <div className={styles.panelHeading}><div><h2>{roleNavigation[role].find((item) => item.id === section)?.label}</h2><p>Only records permitted for your account and assignment are shown.</p></div><span>{list.length} records</span></div>
    {list.length ? <div className={styles.recordList}>{list.map((row) => <article key={row.id}><div><span>{row.eyebrow}</span><h3>{row.title}</h3><p>{row.detail}</p></div><b className={styles.statusTag}>{row.status}</b></article>)}</div> : <EmptyState/>}
    <ModuleActions section={section} snapshot={snapshot} busy={busy} perform={perform}/>
  </section>;
}

function QueueContent({ snapshot, patientName, busy, perform }: WorkspaceProps) {
  const role = snapshot.currentUser.role;
  if (role === "admin") {
    const unassigned = snapshot.pharmacistReviews.find((review) => !review.pharmacistId);
    const pharmacist = snapshot.visibleUsers.find((user) => user.role === "clinical-pharmacist");
    return <div className={styles.queueList}>
      {unassigned && pharmacist && <article><span className={styles.queueIcon}><Pill/></span><div><h3>{patientName(unassigned.patientId)}</h3><p>Paid ₹99 review is ready for clinical pharmacist assignment.</p></div><span className={styles.statusTag}>{unassigned.status}</span><button disabled={!!busy} onClick={() => perform({ action: "review.assign", reviewId: unassigned.id, pharmacistId: pharmacist.id }, "Review assigned. The clinical pharmacist queue now shows this patient.")}>Assign review</button></article>}
      {snapshot.appointments.slice(0, 6).map((appointment) => <article key={appointment.id}><DateTile value={appointment.startsAt}/><div><h3>{patientName(appointment.patientId)}</h3><p>{appointment.service} with {professionalName(snapshot, appointment.professionalId)}</p></div><span className={styles.statusTag}>{appointment.status}</span><button disabled={!!busy} onClick={() => perform({ action: "appointment.reschedule", appointmentId: appointment.id, startsAt: "2026-11-08T11:30:00+05:30" }, "Appointment updated across the admin, patient and assigned professional views.")}>Move to 8 Nov</button></article>)}
    </div>;
  }

  if (role === "patient") {
    const next = snapshot.appointments.find((appointment) => appointment.status === "scheduled");
    const patient = snapshot.patients[0];
    const membership = snapshot.memberships[0];
    const quote = snapshot.quotations.find((item) => item.status === "issued");
    const review = snapshot.pharmacistReviews[0];
    const consultation = snapshot.consultations[0];
    const request = snapshot.prescriptionRequests[0];
    return <div className={styles.patientSummary}>
      {snapshot.canSwitchDemoRoles && <section className={styles.workflowActions} aria-label="Connected demo actions">
        <div><span>Start a connected journey</span><h3>Use fictional details only</h3><p>Each action writes to the shared demo database and appears in the appropriate professional queue.</p></div>
        <div className={styles.workflowButtons}>
          {!review && <button disabled={!!busy} onClick={() => perform({ action: "review.submit", consent: true, medicationCount: 2, concerns: ["Medication timing"], patientQuestions: ["What should I discuss with my doctor?"] }, "Consent, questionnaire and fictional ₹99 payment recorded. The review is waiting for administrator assignment.")}>Start ₹99 review</button>}
          {!consultation && <button disabled={!!busy} onClick={() => perform({ action: "consultation.book", consent: true, startsAt: "2026-11-12T10:30:00+05:30", presentingConcern: "Independent metabolic and endocrine health consultation." }, "Fictional ₹499 doctor consultation booked and added to the assigned doctor queue.")}>Book ₹499 doctor</button>}
          {!request && <button disabled={!!busy} onClick={() => perform({ action: "prescription.submit", consent: true, prescriptionReference: "DEMO-ANJALI-2026", coldChainRequired: true }, "Prescription assistance request sent to the fictional partner pharmacy.")}>Request prescription help</button>}
        </div>
      </section>}
      <article className={styles.nextAppointment}><CalendarDays/><div><span>Appointments</span><h3>{next?.service ?? "Consultation scheduling"}</h3><p>{next ? formatDate(next.startsAt) : "Open My appointments to check availability and manage your bookings."}</p></div></article>
      <div className={styles.patientCards}><article><span>Membership</span><strong>{membership?.plan ?? "No active membership"}</strong><p>{membership ? `${membership.used.fitness} of ${membership.allowances.fitness} fitness sessions used` : "No membership is required for independent services."}</p></article><article><span>Progress</span><strong>{patient ? `${bmi(patient.weightKg, patient.heightCm)} BMI` : "Not recorded"}</strong><p>{patient ? `${patient.weightKg} kg recorded` : "No measurements available"}</p></article></div>
      {quote && <article className={styles.quotePreview}><Store/><div><span>Verified demo quotation</span><h3>{quote.product}</h3><p>₹{quote.productPrice + quote.deliveryCharge + quote.tax} total. Payment remains pharmacy-controlled.</p></div><button disabled={!!busy} onClick={() => perform({ action: "quotation.accept", quotationId: quote.id }, "Quotation acceptance recorded in both patient and pharmacy views.")}>Accept demo quote</button></article>}
    </div>;
  }

  if (role === "doctor") return <div className={styles.queueList}>{snapshot.consultations.slice(0, 6).map((consultation) => <article key={consultation.id}><span className={styles.queueIcon}><BriefcaseMedical/></span><div><h3>{patientName(consultation.patientId)}</h3><p>{consultation.presentingConcern}</p></div><span className={styles.statusTag}>{consultation.status}</span>{consultation.status !== "completed" && <button disabled={!!busy} onClick={() => perform({ action: "consultation.complete", consultationId: consultation.id, patientSummary: "Your fictional consultation is complete. Review the documented next steps and contact the care team with questions.", referNutrition: true, referFitness: true }, "Consultation completed. Nutrition and activity referrals were sent to the assigned professionals.")}>Complete and refer</button>}</article>)}</div>;

  if (role === "clinical-pharmacist") return <div className={styles.queueList}>{snapshot.pharmacistReviews.slice(0, 6).map((review) => <article key={review.id}><span className={styles.queueIcon}><Pill/></span><div><h3>{patientName(review.patientId)}</h3><p>{review.medicationCount} medicines. {review.questionnaireScreens}-screen questionnaire ready.</p></div><span className={styles.statusTag}>{review.status}</span>{review.status !== "completed" && <button disabled={!!busy} onClick={() => perform({ action: "review.complete", reviewId: review.id, summary: "Your medicine history and questions were reviewed. This summary does not diagnose, prescribe or determine GLP-1 eligibility." }, "Review completed and authorised summary released to the patient.")}>Complete review</button>}</article>)}</div>;

  if (role === "nutritionist") return <div className={styles.queueList}>{snapshot.nutritionPlans.map((plan) => <article key={plan.id}><span className={styles.queueIcon}><Leaf/></span><div><h3>{patientName(plan.patientId)}</h3><p>{plan.title}</p></div><span className={styles.statusTag}>{plan.status}</span>{plan.status === "referred" && <button disabled={!!busy} onClick={() => perform({ action: "nutrition.save", planId: plan.id, notes: "Fictional balanced meal framework with practical protein, hydration and meal-timing goals." }, "Draft nutrition plan saved in the shared record.")}>Save draft</button>}{plan.status === "draft" && <button disabled={!!busy} onClick={() => perform({ action: "nutrition.publish", planId: plan.id }, "Nutrition plan published to the patient portal.")}>Publish plan</button>}{plan.status === "published" && !plan.followUp && <button disabled={!!busy} onClick={() => perform({ action: "nutrition.followup", planId: plan.id, followUp: "Fictional follow-up recorded. Hydration and protein goals reviewed." }, "Nutrition follow-up recorded.")}>Record follow-up</button>}</article>)}</div>;

  if (role === "fitness-trainer") return <div className={styles.queueList}>{snapshot.fitnessPlans.map((plan) => <article key={plan.id}><span className={styles.queueIcon}><Dumbbell/></span><div><h3>{patientName(plan.patientId)}</h3><p>{plan.title}</p></div><span className={styles.statusTag}>{plan.status}</span>{plan.status === "referred" && <button disabled={!!busy} onClick={() => perform({ action: "fitness.save", planId: plan.id, restrictions: ["Follow clinician-provided limits", "Stop for concerning symptoms"] }, "Draft activity plan saved in the shared record.")}>Save draft</button>}{plan.status === "draft" && <button disabled={!!busy} onClick={() => perform({ action: "fitness.publish", planId: plan.id }, "Activity plan published to the patient portal.")}>Publish plan</button>}{plan.status === "published" && !plan.followUp && <button disabled={!!busy} onClick={() => perform({ action: "fitness.followup", planId: plan.id, followUp: "Fictional follow-up recorded. Movement tolerance reviewed." }, "Activity follow-up recorded.")}>Record follow-up</button>}</article>)}</div>;

  return <div className={styles.queueList}>{snapshot.prescriptionRequests.map((request) => <article key={request.id}><span className={styles.queueIcon}><Store/></span><div><h3>{patientName(request.patientId)}</h3><p>{request.prescriptionReference}. {request.coldChainRequired ? "Cold-chain review required." : "Standard handling record."}</p></div><span className={styles.statusTag}>{request.verificationStatus}</span>{request.verificationStatus === "queued" && <button disabled={!!busy} onClick={() => perform({ action: "prescription.verify", requestId: request.id, stock: "available" }, "Prescription and stock checks recorded by the fictional pharmacy.")}>Verify</button>}{request.verificationStatus === "verified" && !request.quotationId && <button disabled={!!busy} onClick={() => perform({ action: "quotation.issue", requestId: request.id, productPrice: 1450 }, "Demo quotation issued and released to the patient.")}>Issue quote</button>}{request.quotationId && request.fulfillmentStatus !== "awaiting-acceptance" && request.fulfillmentStatus !== "delivered" && <button disabled={!!busy} onClick={() => perform({ action: "fulfilment.advance", requestId: request.id }, "Fictional fulfilment status advanced.")}>Advance status</button>}</article>)}</div>;
}

function ModuleActions({ section, snapshot, busy, perform }: Omit<WorkspaceProps, "patientName"> & { section: string }) {
  const role = snapshot.currentUser.role;
  if (role === "admin" && section === "quality" && snapshot.canSwitchDemoRoles) return <button className={styles.primaryAction} disabled={!!busy} onClick={() => perform({ action: "demo.reset" }, "Shared demo data reset to the fictional seed state.")}>Reset shared demo data</button>;
  if (role === "fitness-trainer" && section === "safety" && snapshot.patients[0]) return <button className={styles.primaryAction} disabled={!!busy} onClick={() => perform({ action: "escalation.create", patientId: snapshot.patients[0].id, concern: "Fictional patient reported dizziness during planned activity. Session stopped and clinician review requested." }, "Safety concern sent to the assigned doctor and recorded in the audit trail.")}>Create demo safety escalation</button>;
  if (role === "doctor" && section === "escalations" && snapshot.escalations[0]?.status === "open") return <button className={styles.primaryAction} disabled={!!busy} onClick={() => perform({ action: "escalation.acknowledge", escalationId: snapshot.escalations[0].id, response: "Fictional clinician acknowledgement recorded. Patient advised to follow appropriate medical guidance." }, "Escalation acknowledged and shared with the care team.")}>Acknowledge escalation</button>;
  return null;
}

type WorkspaceProps = {
  snapshot: PortalSnapshot;
  patientName: (patientId: string) => string;
  busy: string | null;
  perform: (mutation: PortalMutation, success: string) => Promise<void>;
};

function dashboardMetrics(snapshot: PortalSnapshot) {
  const role = snapshot.currentUser.role;
  if (role === "admin") return [
    { label: "Fictional patients", value: String(snapshot.patients.length), note: `${snapshot.patients.filter((patient) => patient.administrativeStatus === "awaiting-review").length} awaiting review` },
    snapshot.canSwitchDemoRoles
      ? { label: "Upcoming appointments", value: String(snapshot.appointments.filter((item) => item.status === "scheduled").length), note: "Across assigned services" }
      : { label: "Scheduling", value: "Appointments", note: "View bookings in the Appointments tab" },
    { label: "Active memberships", value: String(snapshot.memberships.filter((item) => item.status === "active").length), note: "ObeNext service records" },
    { label: "Open operations", value: String(snapshot.prescriptionRequests.filter((item) => item.verificationStatus !== "verified").length), note: "Pharmacy status only" },
  ];
  if (role === "patient") return [
    snapshot.canSwitchDemoRoles
      ? { label: "Upcoming", value: String(snapshot.appointments.filter((item) => item.status === "scheduled").length), note: "Consultations" }
      : { label: "Scheduling", value: "Appointments", note: "View availability in My appointments" },
    { label: "Care plans", value: String(snapshot.nutritionPlans.length + snapshot.fitnessPlans.length), note: "Published plans" },
    { label: "Membership", value: snapshot.memberships[0]?.plan ?? "Independent", note: snapshot.memberships[0]?.status ?? "No active plan" },
    { label: "Pharmacy", value: snapshot.prescriptionRequests[0]?.fulfillmentStatus.replaceAll("-", " ") ?? "No request", note: "Independent status" },
  ];
  if (role === "doctor") return [
    snapshot.canSwitchDemoRoles
      ? { label: "Today", value: String(snapshot.appointments.length), note: "Assigned appointments" }
      : { label: "Scheduling", value: "Appointments", note: "Publish slots in the Appointments tab" },
    snapshot.canSwitchDemoRoles
      ? { label: "Draft notes", value: String(snapshot.consultations.filter((item) => item.status === "draft").length), note: "Need completion" }
      : { label: "Clinical notes", value: "Consultations", note: "Draft and sign notes for attended visits" },
    { label: "Awaiting records", value: String(snapshot.consultations.filter((item) => item.status === "awaiting-records").length), note: "Clinical queue" },
    { label: "Escalations", value: String(snapshot.escalations.filter((item) => item.status === "open").length), note: "Assigned concerns" },
  ];
  if (role === "clinical-pharmacist") return [
    { label: "New reviews", value: String(snapshot.pharmacistReviews.filter((item) => item.status === "queued").length), note: "₹99 independent service" },
    { label: "Scheduled", value: String(snapshot.pharmacistReviews.filter((item) => item.status === "scheduled").length), note: "Fictional discussions" },
    { label: "In review", value: String(snapshot.pharmacistReviews.filter((item) => item.status === "in-review").length), note: "Medication histories" },
    { label: "Completed", value: String(snapshot.pharmacistReviews.filter((item) => item.status === "completed").length), note: "Summaries released" },
  ];
  if (role === "nutritionist") return planMetrics(snapshot.nutritionPlans);
  if (role === "fitness-trainer") return planMetrics(snapshot.fitnessPlans);
  return [
    { label: "Verification queue", value: String(snapshot.prescriptionRequests.filter((item) => item.verificationStatus === "queued").length), note: "Assigned requests" },
    { label: "Clarifications", value: String(snapshot.prescriptionRequests.filter((item) => item.verificationStatus === "clarification-required").length), note: "Prescriber response needed" },
    { label: "Quotations", value: String(snapshot.quotations.filter((item) => item.status === "issued").length), note: "Awaiting patient" },
    { label: "Fulfilment", value: String(snapshot.prescriptionRequests.filter((item) => !["not-started", "delivered"].includes(item.fulfillmentStatus)).length), note: "Demo status only" },
  ];
}

function planMetrics(plans: Array<{ status: string }>) {
  return [
    { label: "Assigned", value: String(plans.length), note: "Assigned patients" },
    { label: "Referrals", value: String(plans.filter((item) => item.status === "referred").length), note: "Awaiting assessment" },
    { label: "Draft plans", value: String(plans.filter((item) => item.status === "draft").length), note: "Need completion" },
    { label: "Published", value: String(plans.filter((item) => item.status === "published").length), note: "Patient-visible" },
  ];
}

function moduleRows(section: string, snapshot: PortalSnapshot, patientName: (id: string) => string) {
  const role = snapshot.currentUser.role;
  if (section === "reports") return snapshot.intakeAssessments.filter(item=>item.reports).map(item=>({id:item.id,eyebrow:"Report availability at intake",title:item.patientName,detail:item.reports?.choice==="have" ? "The patient reported having existing reports." : "The patient did not report existing reports at intake.",status:item.status}));
  if (section === "medications") return snapshot.intakeAssessments.filter(item=>item.answers).map(item=>({id:item.id,eyebrow:"Patient-provided information",title:item.patientName,detail:item.answers!.medications,status:item.status}));
  if (section === "patients" || section === "records") return snapshot.patients.map((patient) => ({ id: patient.id, eyebrow: patient.city, title: patient.name, detail: `${patient.age} years. ${patient.membership}. ${patient.preferredLanguage}.`, status: patient.administrativeStatus }));
  if (section === "assessments") return snapshot.referrals.filter(item => item.discipline === role).map(item => ({ id: item.id, eyebrow: "Assigned referral", title: patientName(item.patientId), detail: item.reason, status: item.status }));
  if (section === "appointments" || section === "followups") {
    const appointments = snapshot.appointments.map((item) => ({ id: item.id, eyebrow: formatDate(item.startsAt), title: patientName(item.patientId), detail: item.service, status: item.status }));
    if (section !== "followups" || role !== "nutritionist") return appointments;
    return [...appointments, ...snapshot.nutritionPlans.filter(item => item.followUp || item.status === "revision-due").map(item => ({ id: item.id, eyebrow: "Nutrition follow-up", title: patientName(item.patientId), detail: item.followUp ?? item.title, status: item.status }))];
  }
  if (section === "consultations") return snapshot.consultations.map((item) => ({ id: item.id, eyebrow: "Clinical workspace", title: patientName(item.patientId), detail: item.presentingConcern, status: item.status }));
  if (section === "reviews") return snapshot.pharmacistReviews.map((item) => ({ id: item.id, eyebrow: `₹99 review · ${item.questionnaireScreens} screens`, title: patientName(item.patientId), detail: `${item.medicationCount} medicines. ${item.reportedConcerns.join(", ")}.`, status: item.status }));
  if (section === "plans" || section === "care") return [
    ...(role === "fitness-trainer" ? [] : snapshot.nutritionPlans).map((item) => ({ id: item.id, eyebrow: "Nutrition", title: patientName(item.patientId), detail: item.followUp ?? item.title, status: item.status })),
    ...(role === "nutritionist" ? [] : snapshot.fitnessPlans).map((item) => ({ id: item.id, eyebrow: "Activity", title: patientName(item.patientId), detail: item.followUp ?? item.title, status: item.status })),
    ...snapshot.referrals.filter(item => section === "care" || item.discipline === role).map((item) => ({ id: item.id, eyebrow: "Referral", title: patientName(item.patientId), detail: item.discipline.replace("-", " "), status: item.status })),
  ];
  if (section === "membership" || section === "memberships") return snapshot.memberships.map((item) => ({ id: item.id, eyebrow: section === "memberships" ? patientName(item.patientId) : item.startsOn, title: item.plan, detail: `Runs until ${item.endsOn}.${item.status === "active" ? ` Includes ${CARE_PLAN_SUPPORT}.` : ""}`, status: item.status }));
  if (section === "progress") return snapshot.patients.map(patient => ({ id: patient.id, eyebrow: "Saved patient profile", title: `${patient.weightKg} kg`, detail: `${patient.heightCm} cm · BMI ${bmi(patient.weightKg, patient.heightCm)}`, status: "Recorded" }));
  if (["prescription", "verification", "fulfilment", "incidents"].includes(section)) {
    return snapshot.prescriptionRequests.filter((item) => {
      if (section === "verification") return item.verificationStatus === "queued" || item.verificationStatus === "clarification-required";
      if (section === "fulfilment") return item.verificationStatus === "verified" && item.fulfillmentStatus !== "not-started" && item.fulfillmentStatus !== "cancelled";
      if (section === "incidents") return item.verificationStatus === "clarification-required" || item.verificationStatus === "cancelled" || item.fulfillmentStatus === "cancelled";
      return true;
    }).map((item) => ({ id: item.id, eyebrow: item.prescriptionReference, title: patientName(item.patientId), detail: `${item.verificationStatus}. ${item.fulfillmentStatus}.`, status: item.coldChainRequired ? "cold-chain check" : item.fulfillmentStatus }));
  }
  if (section === "quotations") return snapshot.quotations.map((item) => ({ id: item.id, eyebrow: item.stock, title: item.product, detail: `₹${item.productPrice} plus ₹${item.deliveryCharge} delivery.`, status: item.status }));
  if (section === "quality" || section === "escalations" || section === "safety") {
    const escalations = snapshot.escalations.map((item) => ({ id: item.id, eyebrow: item.severity, title: patientName(item.patientId), detail: item.concern, status: item.status }));
    if (section !== "quality") return escalations;
    return [...escalations, ...snapshot.auditEvents.map((item) => ({ id: item.id, eyebrow: item.entityType, title: item.action.replaceAll(".", " "), detail: new Date(item.at).toLocaleString("en-IN"), status: roleLabels[item.role] }))];
  }
  if (section === "professionals") return snapshot.visibleUsers.filter((item) => item.role !== "patient" && item.role !== "admin").map((item) => ({ id: item.id, eyebrow: roleLabels[item.role], title: item.name, detail: item.email, status: "Registered account" }));
  return [];
}

function ScopeBoundary({ role }: { role: PortalRole }) {
  const copy: Record<PortalRole, string> = {
    admin: "Administrative access excludes unrestricted clinical notes. Medicine-sale revenue is not counted as ObeNext revenue.",
    patient: "Only records belonging to your account are visible. Uploads, messaging and payments are not available yet.",
    doctor: "Medical decisions remain independent. No automatic GLP-1 eligibility, prescription or dose escalation is generated.",
    "clinical-pharmacist": "This workspace supports information and reconciliation. It cannot diagnose, prescribe, approve treatment or change doses.",
    nutritionist: "Nutrition plans stay within verified scope and cannot alter prescribed medicines.",
    "fitness-trainer": "Activity planning does not replace medical clearance. Urgent symptoms require emergency care.",
    pharmacy: "Pharmacy ordering is not active yet. Partner verification and fulfilment will be connected separately.",
  };
  return <p><ShieldCheck/>{copy[role]}</p>;
}

function EmptyState() { return <div className={styles.emptyState}><ClipboardList/><h3>No permitted records</h3><p>Your account currently has no assigned items in this module.</p></div>; }
function DateTile({ value }: { value: string }) { const date = new Date(value); return <time className={styles.dateTile}><b>{date.getDate()}</b><span>{date.toLocaleDateString("en-IN", { month: "short" })}</span></time>; }
function professionalName(snapshot: PortalSnapshot, id: string) { return snapshot.visibleUsers.find((user) => user.id === id)?.name ?? "assigned professional"; }
function formatDate(value: string) { return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }); }
function bmi(weightKg: number, heightCm: number) { return (weightKg / ((heightCm / 100) ** 2)).toFixed(1); }
function initials(name: string) { return name.replace("(Demo)", "").trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join(""); }
function queueCount(snapshot: PortalSnapshot) { const role = snapshot.currentUser.role; return role === "admin" ? snapshot.appointments.length : role === "patient" ? snapshot.appointments.length + snapshot.nutritionPlans.length + snapshot.fitnessPlans.length : role === "doctor" ? snapshot.consultations.length : role === "clinical-pharmacist" ? snapshot.pharmacistReviews.length : role === "nutritionist" ? snapshot.nutritionPlans.length : role === "fitness-trainer" ? snapshot.fitnessPlans.length : snapshot.prescriptionRequests.length; }
function primaryQueueTitle(role: PortalRole) { return ({ admin: "Appointment operations", patient: "Your next steps", doctor: "Consultation workspace", "clinical-pharmacist": "Medication review queue", nutritionist: "Nutrition plan queue", "fitness-trainer": "Activity plan queue", pharmacy: "Prescription verification queue" } as Record<PortalRole, string>)[role]; }
function primaryQueueIntro(role: PortalRole) { return ({ admin: "Coordinate registered patients without opening unrestricted clinical notes.", patient: "Your saved assessments and authorized care updates appear in this workspace.", doctor: "Only assigned patients and consultations are available.", "clinical-pharmacist": "Complete medication information reviews without prescribing actions.", nutritionist: "Create and publish plans for assigned patients only.", "fitness-trainer": "Plan appropriate activity and escalate safety concerns.", pharmacy: "Partner prescription and fulfilment records appear here once connected." } as Record<PortalRole, string>)[role]; }
function dashboardTitle(role: PortalRole) { return ({ admin: "Care operations, clearly coordinated.", patient: "Your care, in one protected view.", doctor: "Clinical work, organised around each patient.", "clinical-pharmacist": "Medication reviews with clear professional boundaries.", nutritionist: "Nutrition planning connected to the wider care team.", "fitness-trainer": "Activity support with safety kept visible.", pharmacy: "Independent verification and fulfilment control." } as Record<PortalRole, string>)[role]; }
function dashboardIntro(role: PortalRole, section: string) { if (section !== "dashboard") return "Filtered to the records and actions permitted for your account."; return ({ admin: "Operational visibility without unrestricted access to confidential clinical content.", patient: "Your saved assessments and available care records in one connected account.", doctor: "Assigned appointments, clinical documentation and safety escalations.", "clinical-pharmacist": "Questionnaire summaries, medicine histories and patient-facing review notes.", nutritionist: "Assigned assessments, practical plans and follow-up status.", "fitness-trainer": "Movement plans, restrictions and rapid safety escalation.", pharmacy: "Prescription checks, quotations and dispensing status remain pharmacy-controlled." } as Record<PortalRole, string>)[role]; }
