import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileCheck2, Scale, ShieldCheck, Store } from "lucide-react";
import { PrescriptionAssistanceDemo } from "@/components/prescription-assistance";

export const metadata: Metadata = { title: "Prescription assistance" };

const pathway = [
  [FileCheck2, "Share an existing prescription", "Attach a legible prescription to a saved assessment in your patient portal for your assigned doctor."],
  [Scale, "Express affordability preferences", "Review indicative options without treating price comparison as clinical or dispensing approval."],
  [Store, "Licensed pharmacy verification", "The pharmacy verifies the prescription, selected preference, stock, final price and lawful delivery coverage."],
  [ShieldCheck, "Authorization before fulfillment", "Any required product change remains blocked until an appropriate prescriber authorizes it."],
] as const;

export default function Page() {
  return <div className="prescription-page">
    <section className="section-shell prescription-hero">
      <div className="prescription-hero-copy">
        <p className="eyebrow">Independent prescription assistance</p>
        <h1>Already prescribed? See what happens next.</h1>
        <p className="lede">ObeNext can explain a future coordination pathway between you and an independent licensed pharmacy. Membership is not required, and product preference never replaces pharmacy verification or prescriber authorization.</p>
        <div className="button-row"><Link className="button primary" href="/portal">Open patient portal <ArrowRight size={17}/></Link><a className="button secondary" href="#prescription-demo-title">Explore the demo</a><Link className="button secondary" href="/safety">Read safety information</Link></div>
      </div>
      <div className="prescription-hero-panel" aria-label="Prescription assistance safeguards">
        <span className="prescription-hero-orbit one"/><span className="prescription-hero-orbit two"/>
        <div><FileCheck2/><b>Prescription</b><small>Patient supplied</small></div>
        <i aria-hidden="true"/>
        <div><Store/><b>Pharmacy review</b><small>Independent verification</small></div>
        <i aria-hidden="true"/>
        <div><ShieldCheck/><b>Authorized next step</b><small>No automatic substitution</small></div>
      </div>
    </section>

    <section className="section prescription-pathway" aria-labelledby="prescription-pathway-title">
      <div className="section-shell">
        <div className="prescription-section-heading"><div><p className="eyebrow">How it works</p><h2 id="prescription-pathway-title">Preference first. Verification next.</h2></div><p className="lede">The sequence keeps affordability exploration useful while preserving prescription integrity.</p></div>
        <div className="prescription-pathway-grid">{pathway.map(([Icon, title, copy], index) => <article key={title}><span>0{index + 1}</span><Icon/><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </div>
    </section>

    <PrescriptionAssistanceDemo />
  </div>;
}
