"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Activity, Apple, Bell, CalendarDays, ChartNoAxesCombined, Check, ChevronRight,
  CircleDollarSign, ClipboardList, CreditCard, Dumbbell, FileText, HeartHandshake, LayoutDashboard,
  FlaskConical, Menu, MessageSquare, Pill, Search, Settings, ShieldCheck, Store, WalletCards, X,
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { demoCalendar, patientProfiles, type PatientProfile, type PatientProfileId } from "@/lib/patient-dashboard-data";
import { fictionalInvestigationSnapshot } from "@/lib/laboratory-services";
import { Wordmark } from "@/components/header";
import { VerifiedPharmacyQuoteCard } from "@/components/verified-pharmacy-quote";
import styles from "@/components/patient-dashboard.module.css";

type DashboardStatus = "ready" | "loading" | "error";
type ViewId = "overview" | "initial-assessment" | "investigations" | "lab-reports" | "appointments" | "care-plan" | "progress" | "prescriptions" | "pharmacy-quote" | "expenses" | "nutrition" | "fitness" | "pharmacist" | "billing" | "messages" | "settings";

const navItems = [
  ["overview", "Overview", LayoutDashboard], ["initial-assessment", "My Initial Assessment", ClipboardList],
  ["investigations", "My Investigations", FlaskConical], ["lab-reports", "My Lab Reports", FileText], ["appointments", "My Appointments", CalendarDays],
  ["care-plan", "My Care Plan", ClipboardList], ["progress", "Health Progress", ChartNoAxesCombined],
  ["prescriptions", "My Prescription Requests", Pill], ["pharmacy-quote", "Pharmacy Quotation", Store],
  ["expenses", "Care Expense Summary", CircleDollarSign], ["nutrition", "Nutrition", Apple],
  ["fitness", "Fitness", Dumbbell], ["pharmacist", "Clinical Pharmacist Support", HeartHandshake],
  ["billing", "Billing and Credits", WalletCards], ["messages", "Messages", MessageSquare],
  ["settings", "Settings", Settings],
] as const;

const navGroups: Array<{ label: string; items: typeof navItems[number][] }> = [
  { label: "Home", items: navItems.filter(([id]) => id === "overview") },
  { label: "My care", items: navItems.filter(([id]) => ["initial-assessment", "investigations", "lab-reports", "appointments", "care-plan", "progress"].includes(id)) },
  { label: "Pharmacy", items: navItems.filter(([id]) => ["prescriptions", "pharmacy-quote", "expenses"].includes(id)) },
  { label: "Support", items: navItems.filter(([id]) => ["nutrition", "fitness", "pharmacist", "messages"].includes(id)) },
  { label: "Account", items: navItems.filter(([id]) => ["billing", "settings"].includes(id)) },
];

const viewCopy: Record<Exclude<ViewId, "overview">, { title: string; intro: string }> = {
  "initial-assessment": { title: "My Initial Assessment", intro: "Appointment and assessment episode statuses remain separate so your next clinical step stays clear." },
  investigations: { title: "My Investigations", intro: "Track a clinician-issued request, laboratory choice, collection, report and review as separate states." },
  "lab-reports": { title: "My Lab Reports", intro: "Only authorized roles should access real reports. Everything shown here is fictional demonstration data." },
  appointments: { title: "My appointments", intro: "Consultations shown here are fictional examples and are not live bookings." },
  "care-plan": { title: "My care plan", intro: "Plan details adapt to the selected demonstration relationship." },
  progress: { title: "Health progress", intro: "Only patient-entered or clinically verified measures should appear in a connected service." },
  prescriptions: { title: "My Prescription Requests", intro: "ObeNext does not approve or sell medicines inside this demonstration." },
  "pharmacy-quote": { title: "Pharmacy Quotation", intro: "An exact product quote requires an authorized prescription and independent licensed-pharmacy verification." },
  expenses: { title: "Care Expense Summary", intro: "Membership, medicine, laboratory and delivery amounts remain separate until verified records are available." },
  nutrition: { title: "Nutrition", intro: "Recommendations shown here are sample care coordination, not individual dietary advice." },
  fitness: { title: "Fitness", intro: "Activity guidance requires appropriate screening and individual context." },
  pharmacist: { title: "Clinical pharmacist support", intro: "Follow-ups support medicine questions and safe coordination where applicable." },
  billing: { title: "Billing and credits", intro: "Any live balance must come from verified billing records." },
  messages: { title: "Messages", intro: "A connected service would use a secure care inbox. No messages are stored in this demo." },
  settings: { title: "Settings", intro: "Privacy, communication and accessibility preferences would be managed here." },
};

export function PatientDashboard({ status = "ready" }: { status?: DashboardStatus }) {
  const [profileId, setProfileId] = useState<PatientProfileId>("consultation");
  const [view, setView] = useState<ViewId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const profile = patientProfiles[profileId];

  if (status === "loading") return <DashboardLoading />;
  if (status === "error") return <DashboardError />;

  const chooseView = (next: ViewId) => {
    setView(next);
    setMobileNavOpen(false);
  };

  return <div className={`${styles.dashboard} patient-dashboard-root`}>
    <header className={styles.topbar}>
      <div className={styles.mobileBrand}><Wordmark /></div>
      <button className={styles.mobileMenu} type="button" aria-expanded={mobileNavOpen} aria-controls="patient-navigation" onClick={() => setMobileNavOpen((open) => !open)}>
        {mobileNavOpen ? <X /> : <Menu />}<span className="sr-only">{mobileNavOpen ? "Close patient navigation" : "Open patient navigation"}</span>
      </button>
      <form className={styles.search} onSubmit={(event) => { event.preventDefault(); const match = navItems.find(([, label]) => label.toLowerCase().includes(searchQuery.trim().toLowerCase())); if (match) chooseView(match[0]); }}><Search aria-hidden="true" /><label className="sr-only" htmlFor="portal-search">Search the demo portal</label><input id="portal-search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search your care" list="portal-search-options" /><datalist id="portal-search-options">{navItems.map(([, label]) => <option key={label} value={label}/>)}</datalist><button className="sr-only" type="submit">Open matching section</button></form>
      <div className={styles.topActions}>
        <button type="button" aria-label="Notifications" onClick={() => chooseView("messages")}><Bell /><span>2</span></button>
        <div className={styles.patientIdentity}><span>AM</span><div><b>Ananya Mehta</b><small>Fictional patient</small></div></div>
      </div>
    </header>

    <aside id="patient-navigation" className={`${styles.sidebar} ${mobileNavOpen ? styles.sidebarOpen : ""}`}>
      <div className={styles.desktopBrand}><span aria-hidden="true">N</span><Wordmark className={styles.brand} /></div>
      <nav aria-label="Patient portal navigation">
        {navGroups.map((group) => <div className={styles.navGroup} key={group.label}>
          <p className={styles.navLabel}>{group.label}</p>
          {group.items.map(([id, label, Icon]) => <button key={id} type="button" title={label} className={view === id ? styles.activeNav : ""} aria-current={view === id ? "page" : undefined} onClick={() => chooseView(id)}>
            <Icon aria-hidden="true" /><span>{label}</span>{id === "messages" && <em>1</em>}
          </button>)}
        </div>)}
      </nav>
      <div className={styles.sidebarHelp}><ShieldCheck /><div><b>Need help?</b><p>Use emergency services for urgent symptoms.</p><Link href="/safety">Safety guidance</Link></div></div>
      <Link className={styles.backToSite} href="/">Back to ObeNext website</Link>
    </aside>

    <main className={styles.main} id="dashboard-content">
      <div className={styles.demoNotice}><ShieldCheck /><span><b>Safe demonstration</b> All names, appointments and records on this page are fictional.</span></div>
      <div className={styles.workspaceHeader}>
        <div><p>Good morning, Ananya</p><h1>{view === "overview" ? "Your care, clearly organized." : viewCopy[view].title}</h1>{view !== "overview" && <span>{viewCopy[view].intro}</span>}</div>
        <label className={styles.profilePicker}>Demo patient state<select value={profileId} onChange={(event) => setProfileId(event.target.value as PatientProfileId)}>
          {Object.values(patientProfiles).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
        </select></label>
      </div>
      {view === "overview" ? <Overview profile={profile} onNavigate={chooseView} /> : <DetailView view={view} profile={profile} />}
    </main>

    <aside className={styles.rightRail} aria-label="Calendar and next actions">
      <CalendarPanel profile={profile} />
      <section className={styles.railSection}><div className={styles.railHeading}><h2>Next actions</h2><button type="button" aria-label="View all actions" onClick={() => chooseView(profile.id === "prescription" ? "prescriptions" : "care-plan")}><ChevronRight /></button></div>
        <div className={styles.taskList}>{profile.tasks.map((task) => <button type="button" key={task.title}><span className={`${styles.taskCheck} ${task.state === "complete" ? styles.taskComplete : ""}`}>{task.state === "complete" && <Check />}</span><span><b>{task.title}</b><small>{task.due}</small></span></button>)}</div>
      </section>
      <section className={styles.railSection}><div className={styles.railHeading}><h2>Notifications</h2></div><div className={styles.notification}><FileText /><p><b>Consultation summary ready</b><span>Review the fictional document preview.</span></p></div></section>
    </aside>
  </div>;
}

function Overview({ profile, onNavigate }: { profile: PatientProfile; onNavigate: (view: ViewId) => void }) {
  return <div className={styles.overview}>
    <section className={styles.planHero}>
      <Image className={styles.heroImage} src="/patient-dashboard-hero-v1.png" alt="A fictional patient reviewing her care plan on a tablet at home" fill priority sizes="(max-width: 700px) 100vw, (max-width: 1180px) 70vw, 52vw" />
      <div className={styles.heroShade} />
      <div className={styles.heroCopy}><span>{profile.status}</span><h2>{profile.plan}</h2><p>{profile.summary}</p>
        <button type="button" onClick={() => onNavigate(profile.id === "prescription" ? "prescriptions" : "care-plan")}>View care details <ChevronRight /></button>
      </div>
    </section>

    <section className={styles.clinicalStatus} aria-labelledby="clinical-status-title">
      <div className={styles.statusHeading}><span><ShieldCheck /></span><div><small>Clinical status</small><h2 id="clinical-status-title">{profile.status}</h2></div></div>
      <p>{profile.summary}</p>
      <div className={styles.statusSteps}>{profile.metrics.slice(0, 3).map((metric, index) => <div key={metric.label} className={index === 0 ? styles.currentStep : ""}><span>{index + 1}</span><p><b>{metric.label}</b><small>{metric.value} · {metric.note}</small></p></div>)}</div>
      <button type="button" onClick={() => onNavigate(profile.id === "consultation" ? "initial-assessment" : "care-plan")}>Review status <ChevronRight /></button>
    </section>

    <section className={styles.metricGrid} aria-label="Care summary">
      {profile.metrics.map((metric) => <article key={metric.label}><small>{metric.label}</small><strong>{metric.value}</strong><span>{metric.note}</span></article>)}
    </section>

    <section className={styles.progressPanel}>
      <div className={styles.panelHeading}><div><h2>Health progress</h2><p>{profile.chartLabel}</p></div><button type="button" onClick={() => onNavigate("progress")}>Open progress <ChevronRight /></button></div>
      {profile.chart.length ? <div className={styles.chartWrap} role="img" aria-label={`${profile.chartLabel}. Fictional sample data.`}>
        <ResponsiveContainer width="100%" height="100%"><AreaChart data={profile.chart} margin={{ top: 16, right: 8, left: -30, bottom: 0 }}>
          <defs><linearGradient id="nestChartFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#35a543" stopOpacity={0.24}/><stop offset="100%" stopColor="#35a543" stopOpacity={0}/></linearGradient></defs>
          <CartesianGrid vertical={false} stroke="rgba(81,125,86,.18)" /><XAxis dataKey="label" axisLine={false} tickLine={false} /><YAxis domain={[0, 5]} ticks={[1,2,3,4,5]} axisLine={false} tickLine={false} /><Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #bce8c2", background: "#f7fcf8" }} /><Area type="monotone" dataKey="value" stroke="#166e21" strokeWidth={3} fill="url(#nestChartFill)" activeDot={{ r: 5 }} />
        </AreaChart></ResponsiveContainer>
      </div> : <EmptyProgress onNavigate={() => onNavigate("progress")} />}
    </section>

    <section className={styles.creditPanel}><div><CreditCard /><span><small>Consultation credit</small><b>{profile.credit}</b></span></div><p>{profile.creditNote}</p><button type="button" onClick={() => onNavigate("billing")}>View billing <ChevronRight /></button></section>

    <section className={styles.servicesPanel}><div className={styles.panelHeading}><div><h2>{profile.id === "prescription" ? "Request pathway" : "Your care schedule"}</h2><p>Fictional service status for interface demonstration.</p></div></div>
      <div className={styles.serviceList}>{profile.services.map((service) => <button type="button" key={service.title} onClick={() => onNavigate(profile.id === "prescription" ? "prescriptions" : service.title.toLowerCase().includes("invest") ? "investigations" : service.title.toLowerCase().includes("lab report") ? "lab-reports" : service.title.toLowerCase().includes("fitness") ? "fitness" : service.title.toLowerCase().includes("diet") ? "nutrition" : service.title.toLowerCase().includes("pharmac") ? "pharmacist" : "care-plan")}><span><b>{service.title}</b><small>{service.detail}</small></span><em>{service.state}</em><ChevronRight /></button>)}</div>
    </section>
  </div>;
}

function DetailView({ view, profile }: { view: Exclude<ViewId, "overview">; profile: PatientProfile }) {
  const content = useMemo(() => {
    if (view === "initial-assessment") return profile.id === "prescription" ? [] : [
      { title: "Initial appointment", detail: profile.id === "consultation" ? "Completed on 14 Oct 2026" : "Completed before continuing care", state: "Completed" },
      { title: "Doctor information", detail: "Identity and registration appear only after verification.", state: "Verification required" },
      { title: "Existing reports", detail: profile.id === "consultation" ? "Two fictional examples listed" : "Reviewed during assessment", state: "Recorded" },
      { title: "New investigations", detail: profile.id === "consultation" ? "Specific fictional request issued by clinician" : "No open request", state: profile.id === "consultation" ? "Requested" : "Complete" },
      { title: "Laboratory choice", detail: profile.id === "consultation" ? "Patient selected own suitable laboratory" : "Assessment record", state: profile.id === "consultation" ? "Own laboratory" : "Complete" },
      { title: "Follow-up scope", detail: profile.id === "consultation" ? "Any results review requires an approved separate policy" : "Follow the active care plan", state: profile.id === "consultation" ? "Policy pending" : "Plan specific" },
      { title: "Further consultation", detail: profile.id === "consultation" ? "Not determined until clinician review" : "Follow the active care plan", state: "Clinician decision" },
      { title: "Assessment episode", detail: profile.id === "consultation" ? "Appointment complete; clinical episode remains open" : "Appropriately completed before plan activation", state: profile.id === "consultation" ? "Awaiting doctor review" : "Completed" },
      { title: "Membership credit", detail: "No credit is assumed. The former ₹999 arrangement remains under founder review.", state: "Not approved" },
    ];
    if (view === "investigations") return profile.id === "prescription" ? [] : profile.id === "consultation" ? [
      { title: "Investigation request", detail: `${fictionalInvestigationSnapshot.requestedItems} fictional items requested by the treating clinician`, state: "Clinician requested" },
      { title: "Laboratory selection", detail: "Patient may choose any suitable qualified laboratory", state: "Own laboratory" },
      { title: "Laboratory booking", detail: "The patient arranges external testing independently", state: "Not booked in ObeNext" },
      { title: "Sample collection", detail: "No verified laboratory status is connected", state: "Not scheduled" },
      { title: "Laboratory report", detail: "No real document is stored in this demonstration", state: "Awaiting" },
      { title: "Doctor review", detail: "Routes to the treating doctor where practicable", state: "Pending results" },
      { title: "Next step", detail: "Complete clinician-requested tests or contact the laboratory about operational issues", state: "Patient action" },
    ] : [
      { title: "Open investigation requests", detail: "No open clinician-directed request in this demonstration", state: "None" },
      { title: "Completed assessment record", detail: "Earlier investigation and review states remain in the fictional audit history", state: "Available" },
    ];
    if (view === "lab-reports") return profile.id === "prescription" ? [] : profile.id === "consultation" ? [
      { title: "REPORT-DEMO-01", detail: "Outside qualified laboratory, collection date shown when available", state: "Awaiting clinician review" },
      { title: "REPORT-DEMO-02", detail: "Outside qualified laboratory, report date recorded", state: "Submitted" },
      { title: "Clinician follow-up", detail: "Wait for the secure results-review message. Do not use this preview for urgent concerns.", state: "Next action" },
    ] : [
      { title: "Assessment report record", detail: "Fictional report history retained as part of the completed assessment", state: "Reviewed" },
      { title: "Open investigation requests", detail: "No open clinician-directed request in this demonstration", state: "None" },
    ];
    if (view === "appointments") return profile.nextAppointment ? [{ title: profile.nextAppointment.title, detail: `${profile.nextAppointment.day} ${profile.nextAppointment.month} at ${profile.nextAppointment.time}`, state: "Sample appointment" }] : [];
    if (view === "care-plan") return [{ title: profile.plan, detail: profile.summary, state: profile.status }, ...profile.services];
    if (view === "progress") return profile.chart.length ? [{ title: profile.chartLabel, detail: "Entries are fictional and shown only to demonstrate the interface.", state: `${profile.chart.length} sample entries` }] : [];
    if (view === "prescriptions") return profile.prescription ? Object.entries(profile.prescription).map(([key, value]) => ({ title: key.replace(/([A-Z])/g, " $1"), detail: value, state: "Demo" })) : [];
    if (view === "expenses") return [
      { title: "Medicine Cost Summary", detail: "No verified licensed-pharmacy quote is connected", state: "Not available" },
      { title: "Laboratory Cost Summary", detail: profile.id === "consultation" ? "Testing, if clinically directed, is billed independently by the selected laboratory" : "No verified laboratory invoice is connected", state: "Separate expense" },
      { title: "Combined Care Expense", detail: "A production total would combine the full ObeNext program price with authorized external invoices without counting the ₹499 assessment twice", state: "Calculation gated" },
    ];
    if (view === "nutrition") return profile.services.filter((item) => item.title.toLowerCase().includes("diet"));
    if (view === "fitness") return profile.services.filter((item) => item.title.toLowerCase().includes("fitness"));
    if (view === "pharmacist") return profile.services.filter((item) => item.title.toLowerCase().includes("pharmac"));
    if (view === "billing") return [{ title: "Assessment credit", detail: profile.creditNote, state: profile.credit }, { title: "Membership prices", detail: "ObeNext Start ₹3,999 and ObeNext Progress ₹10,999. No credit assumed.", state: "Full price" }, { title: "Current balance", detail: "No verified payment data is connected.", state: "Demo only" }];
    if (view === "messages") return [];
    return [{ title: "Communication preferences", detail: "Email and portal notifications", state: "Not connected" }, { title: "Privacy controls", detail: "Account access and consent settings", state: "Not connected" }];
  }, [profile, view]);

  if (view === "pharmacy-quote") return <section className={styles.detailPanel}><VerifiedPharmacyQuoteCard authorized={false} quote={null}/></section>;

  return <section className={styles.detailPanel}>
    {content.length ? <div className={styles.detailGrid}>{content.map((item) => <details key={item.title}><summary><span><b>{item.title}</b><small>{item.detail}</small></span><em>{item.state}</em><ChevronRight /></summary><p>This demonstration does not save changes or connect to clinical, billing, calendar or pharmacy systems.</p></details>)}</div>
      : <div className={styles.emptyState}><span><MessageSquare /></span><h2>{view === "messages" ? "Your secure inbox is empty" : "Nothing to show yet"}</h2><p>No real patient information is connected to this demonstration.</p><button type="button">Refresh demo</button></div>}
  </section>;
}

function CalendarPanel({ profile }: { profile: PatientProfile }) {
  const days = Array.from({ length: 35 }, (_, index) => index - 2);
  return <section className={styles.calendar}><div className={styles.railHeading}><div><small>October 2026</small><h2>Appointments</h2></div><button type="button" aria-label="Calendar details"><CalendarDays /></button></div>
    <div className={styles.weekdays}>{["M","T","W","T","F","S","S"].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
    <div className={styles.calendarGrid}>{days.map((day, index) => { const event = demoCalendar.find((item) => item.day === day); return <span key={index} className={`${day < 1 || day > 31 ? styles.outsideDay : ""} ${event ? styles.eventDay : ""} ${day === Number(profile.nextAppointment?.day) ? styles.selectedDay : ""}`}>{day > 0 && day <= 31 ? day : ""}</span>; })}</div>
    {profile.nextAppointment ? <div className={styles.nextAppointment}><span><b>{profile.nextAppointment.day}</b><small>{profile.nextAppointment.month}</small></span><p><b>{profile.nextAppointment.title}</b><small>{profile.nextAppointment.time}</small><em>{profile.nextAppointment.clinician}</em></p></div>
      : <div className={styles.noAppointment}><CalendarDays /><p><b>No appointment scheduled</b><span>Live calendar booking is not connected.</span></p></div>}
  </section>;
}

function EmptyProgress({ onNavigate }: { onNavigate: () => void }) { return <div className={styles.emptyProgress}><Activity /><div><b>No progress data yet</b><p>Tracking begins only when relevant measures are added with the patient&apos;s knowledge.</p></div><button type="button" onClick={onNavigate}>Learn more</button></div>; }

function DashboardLoading() { return <div className={`${styles.dashboardState} patient-dashboard-root`} role="status" aria-label="Loading patient portal"><div className={styles.loadingSidebar}/><div className={styles.loadingMain}>{[1,2,3,4].map((item) => <span key={item}/>)}</div></div>; }

function DashboardError() { return <div className={`${styles.dashboardState} patient-dashboard-root`} role="alert"><div className={styles.errorCard}><ShieldCheck/><h1>We could not load the portal</h1><p>No patient data was exposed. Try the local preview again.</p><button type="button" onClick={() => window.location.reload()}>Try again</button></div></div>; }
