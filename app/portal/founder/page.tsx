import type { Metadata } from "next";
import { AlertTriangle, Beaker, CalendarCheck2, CircleDollarSign, ClipboardCheck, FileCheck2, LockKeyhole, PackageSearch, RefreshCcw, ShieldCheck, Stethoscope } from "lucide-react";

export const metadata: Metadata = { title: "Founder operations preview" };

const operations = [
  [ClipboardCheck, "Screening", "3 awaiting review", "Administrative queue only"],
  [CalendarCheck2, "Bookings", "2 awaiting confirmation", "No appointment is created here"],
  [Stethoscope, "Consultations", "1 completion pending", "Clinician completion must be verified"],
  [Beaker, "Assessment episodes", "2 awaiting results", "Appointment and episode status stay separate"],
  [FileCheck2, "Results review", "1 clinician queue item", "Administrative staff cannot interpret results"],
  [CircleDollarSign, "Credits", "2 eligible, 1 expiring", "Billing verification required"],
  [RefreshCcw, "Membership interest", "3 undecided", "No conversion incentive attached"],
  [AlertTriangle, "Cancellations", "1 needs review", "Refund policy pending approval"],
  [PackageSearch, "Medicine research", "Restricted", "No catalogue records are exposed on this route"],
] as const;

export default function Page() {
  return <section className="section-shell founder-shell">
    <header className="founder-header"><div><p className="eyebrow">Operations preview</p><h1>Assessment and enrollment oversight</h1><p className="lede">A fictional administrative view for planning booking, report, results-review and credit states without exposing clinical notes or real patient data.</p></div><span>Mock operations</span></header>
    <div className="founder-safeguard"><ShieldCheck/><p>Clinical decisions, prescribing and membership recommendations remain outside commercial conversion metrics. No doctor incentive is represented here.</p></div>
    <div className="founder-grid">{operations.map(([Icon,title,value,note])=><article key={title}><Icon/><small>{title}</small><strong>{value}</strong><p>{note}</p></article>)}</div>
    <section className="founder-catalogue-gate" aria-labelledby="catalogue-gate-title"><LockKeyhole/><div><p className="eyebrow">Release control</p><h2 id="catalogue-gate-title">Medicine research stays server-side and unpublished.</h2><p>The internal model can track SKU verification, historical source dates, pharmacy quotes and publication permission. Access requires production authentication, authorization and audit logging before any record can appear here.</p></div><ul><li>Ordinary administrators cannot determine clinical equivalence.</li><li>Unverified historical values cannot become patient quotations.</li><li>Only licensed-pharmacy quotes can supply product selling prices.</li></ul></section>
    <section className="founder-ledger" aria-labelledby="founder-ledger-title"><div><h2 id="founder-ledger-title">Required audit record</h2><p>Future backend enforcement must make appointment, assessment episode, report access, clinical review, credit eligibility and redemption immutable and traceable.</p></div><ul><li>Consultation, patient and doctor identifiers</li><li>Appointment and assessment episode states</li><li>Document submission and access events</li><li>Clinician-authorized investigation requests</li><li>Results-review and handover responsibility</li><li>Payment owner and invoice reference</li><li>Credit issue, expiry and redemption state</li><li>Membership association and balance</li><li>Included and remaining doctor allowance</li><li>Refunds and authorized adjustments</li><li>Complete audit history</li></ul></section>
  </section>;
}
