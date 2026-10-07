import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowRight, Beaker, Check, HeartPulse, LockKeyhole, PackageCheck, ShieldCheck, Sparkles, Stethoscope } from "lucide-react";
import { FAQAccordion, FinalCTA, PricingEstimator, SectionHeading, StepTimeline } from "@/components/site-components";
import { faqs, nestSteps } from "@/lib/content";

const carePrinciples = [
  [Stethoscope, "Doctor Guided", "Clinical evaluation before treatment."],
  [ShieldCheck, "Prescription Only", "Treatment follows clinical assessment."],
  [PackageCheck, "Protected Delivery", "Controlled handling where required."],
  [LockKeyhole, "Privacy First", "Designed around responsible data handling."],
] as const;

export default function Home() {
  return <>
    <section className="hero section-shell">
      <div className="hero-copy reveal">
        <p className="eyebrow">Doctor-led metabolic care</p>
        <h1>A safe sanctuary for your <em>metabolic reset.</em></h1>
        <p className="lede">Clinically guided care built around assessment, medical oversight, diagnostics, progress tracking and treatment options appropriate to you.</p>
        <div className="button-row"><Link className="button primary" href="/assessment">Check My Eligibility <ArrowRight size={17}/></Link><Link className="button secondary" href="/how-it-works">See How Nest Works</Link></div>
        <p className="microcopy"><LockKeyhole size={14}/> Private assessment · Around 2 minutes</p>
      </div>
      <div className="hero-visual reveal delay-1">
        <div className="image-arch"><Image src="/nest-consultation.png" alt="A woman using a private digital health service at home" fill priority sizes="(max-width: 800px) 100vw, 48vw"/></div>
        <div className="floating-card consult"><span className="status-icon"><Stethoscope size={18}/></span><div><b>Clinical review</b><small>Care plan discussed with you</small></div><Check size={17}/></div>
        <div className="floating-card temperature"><span>Protected delivery</span><strong>4.1°C</strong><small>Demo transport reading</small></div>
      </div>
    </section>

    <section className="trust-strip" aria-label="Care principles">
      <div className="trust-track">
        {[...carePrinciples, ...carePrinciples].map(([Icon,title,copy], index) => (
          <div className="trust-item" key={`${title}-${index}`} aria-hidden={index >= carePrinciples.length ? true : undefined}>
            <Icon size={22}/><span><b>{title}</b><small>{copy}</small></span>
          </div>
        ))}
      </div>
    </section>

    <section className="section-shell editorial-grid">
      <div><p className="eyebrow">The whole picture</p><h2>Your metabolism is more complex than calories alone.</h2><p className="lede">Appetite, sleep, hormones, insulin regulation, genetics, body composition, activity, medicines and your environment can all shape metabolic health.</p><p className="pullquote">Nest looks at the whole metabolic picture.</p></div>
      <div className="orbit" aria-label="Metabolic factors diagram"><div className="orbit-core">Metabolic<br/>health</div>{["Satiety","Sleep","Activity","Hormones","Genetics","Body composition"].map((x,i)=><span key={x} style={{"--i":i} as React.CSSProperties}>{x}</span>)}</div>
    </section>

    <section className="section sage-wash"><div className="section-shell"><SectionHeading eyebrow="How Nest works" title="Metabolic care, made clear." text="A considered path from understanding your health to ongoing support."/><StepTimeline steps={nestSteps}/><Link className="text-link" href="/assessment">Start My Assessment <ArrowRight size={17}/></Link></div></section>

    <section className="section-shell split-section"><div className="ring-graphic"><div className="ring one"/><div className="ring two"/><div className="ring three"/><HeartPulse size={36}/></div><div><p className="eyebrow">Understand first</p><h2>Understand GLP-1 care before deciding whether it is right for you.</h2><p>GLP-1 pathways are involved in appetite signalling, satiety, gastric emptying and glucose regulation. Where prescription treatment is appropriate, gradual titration and ongoing monitoring help clinicians review tolerability and response.</p><div className="note"><ShieldCheck size={20}/> Prescription treatment is considered only after individual clinical assessment.</div><Link className="text-link" href="/glp1-care">Explore GLP-1 Care <ArrowRight size={17}/></Link></div></section>

    <section className="section"><div className="section-shell"><SectionHeading eyebrow="The Nest difference" title="Care that begins before a prescription."/><div className="feature-grid">{[
      [Stethoscope,"Clinical first","Care starts with assessment, not checkout."],[Sparkles,"Transparent","Understand expected care and treatment-related costs."],[ShieldCheck,"Protected","Clinical monitoring and appropriate handling processes."],[Activity,"Continuous","Metabolic care continues beyond the prescription."]
    ].map(([Icon,t,c])=><article className="feature-card" key={String(t)}><Icon/><h3>{String(t)}</h3><p>{String(c)}</p></article>)}</div></div></section>

    <section className="section-shell platform-section"><div><SectionHeading eyebrow="Patient platform" title="Everything in one protected place." text="A calm overview of your plan, check-ins, diagnostics, nutrition and care logistics."/><Link className="text-link" href="/portal/dashboard">Explore the demo portal <ArrowRight size={17}/></Link></div><div className="dashboard-preview"><div className="dash-head"><span><b>Good morning, Ananya</b><small>Demo patient view</small></span><span className="avatar">A</span></div><div className="metric-row"><div><small>Progress</small><strong>−3.8 <i>kg</i></strong></div><div><small>Next check-in</small><strong>12 <i>days</i></strong></div></div><div className="progress-chart" aria-label="Illustrative progress curve"><svg viewBox="0 0 500 120" role="img"><path d="M0 25 C80 30 80 52 160 52 S250 85 330 73 S410 96 500 91"/><path className="fill" d="M0 25 C80 30 80 52 160 52 S250 85 330 73 S410 96 500 91 L500 120 L0 120Z"/></svg></div><div className="dash-list"><span><Beaker/> Diagnostics <b>No new results</b></span><span><PackageCheck/> Shipment <b>In transit</b></span></div></div></section>

    <section className="section sage-dark"><div className="section-shell"><SectionHeading eyebrow="Safe progression" title="Progress at the pace your body can safely tolerate."/><div className="safety-steps">{["Starting phase","Acclimatisation","Clinical review","Ongoing care"].map((x,i)=><div key={x}><span>0{i+1}</span><h3>{x}</h3><p>{["Early response and tolerability monitoring.","Symptoms and appetite changes reviewed.","A clinician considers whether treatment needs adjustment.","Treatment, nutrition, activity and indicators are monitored."][i]}</p></div>)}</div><details className="safety-details"><summary>When should I contact my doctor?</summary><div className="triage-grid"><div><b>Expected or common</b><p>Mild digestive changes can occur. Follow the guidance in your care plan.</p></div><div><b>Needs clinician review</b><p>Persistent, worsening or concerning symptoms should be discussed promptly.</p></div><div><b>Potential emergency</b><p>Seek urgent medical help for severe symptoms or if you feel acutely unwell.</p></div></div></details></div></section>

    <section className="section-shell welcome-grid"><div><p className="eyebrow">The welcome experience</p><h2>Your care shouldn’t arrive like an ordinary parcel.</h2><p className="lede">From digital care to doorstep delivery, the Nest experience should feel continuous.</p><p className="fineprint">Contents depend on your configured care plan; not every item is included.</p></div><div className="box-stack">{["Guidance layer","Care essentials","Connected tracking","Protected medication compartment"].map((x,i)=><div key={x} style={{"--n":i} as React.CSSProperties}><span>0{i+1}</span><b>{x}</b><small>{["Onboarding and education","Clinically appropriate materials","Devices where included","Temperature-controlled where required"][i]}</small></div>)}</div></section>

    <section className="section soft-mint"><div className="section-shell team-home"><SectionHeading eyebrow="Medical team" title="Guided by people who understand metabolic medicine." text="Verified clinician profiles will appear here before launch."/><div className="clinician-placeholder"><div className="portrait-placeholder"><Stethoscope/></div><div><span className="demo-badge">Profile placeholder</span><h3>Clinician profile coming soon</h3><p>Specialty, qualifications, languages and registration information will be published after verification.</p></div></div><Link className="button secondary" href="/medical-team">Meet the Medical Team</Link></div></section>

    <section className="section-shell pricing-home"><SectionHeading eyebrow="Transparent pricing" title="Know what your care may cost before you begin."/><PricingEstimator compact/></section>
    <section className="section-shell faq-section"><SectionHeading eyebrow="Questions, answered" title="Clarity before you begin."/><FAQAccordion items={faqs}/></section>
    <FinalCTA/>
  </>;
}
