import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChartNoAxesColumnIncreasing, ClipboardList, LockKeyhole, PackageCheck, ShieldCheck, Stethoscope, UserRound } from "lucide-react";
import { FAQAccordion, FinalCTA, SectionHeading } from "@/components/site-components";
import { MetabolicEcosystem } from "@/components/metabolic-ecosystem";
import { CarePathSection, ClinicianTrustSection, SocialProofSection } from "@/components/home-editorial";
import { Glp1PathwayVisual } from "@/components/glp1-pathway-visual";
import { CarePlanCards, PatientJourneyChoice } from "@/components/care-plans";
import { faqs } from "@/lib/content";

const carePrinciples = [
  [Stethoscope, "Doctor Guided", "Clinical evaluation before treatment."],
  [ShieldCheck, "Prescription Only", "Treatment follows clinical assessment."],
  [PackageCheck, "Protected Delivery", "Controlled handling where required."],
  [LockKeyhole, "Privacy First", "Designed around responsible data handling."],
] as const;

const safetyStages = [
  { number: "01", title: "Starting phase", copy: "Early response and tolerability monitoring.", image: "/safe-progression-starting-men.png", alt: "A male doctor and male patient reviewing a care plan together" },
  { number: "02", title: "Acclimatisation", copy: "Your body adjusts while appetite, symptoms and day-to-day tolerability are monitored.", image: "/safe-progression-acclimatisation.png", alt: "A woman preparing a balanced meal at home" },
  { number: "03", title: "Clinical review", copy: "A clinician considers whether treatment needs adjustment.", image: "/safe-progression-clinical-review-men.png", alt: "A male doctor and male patient reviewing health information together" },
  { number: "04", title: "Ongoing care", copy: "Regular reviews bring treatment, nutrition, activity and health indicators together over time.", image: "/safe-progression-ongoing-care.png", alt: "A woman walking at a comfortable pace in a park" },
] as const;

const welcomeStages = [
  { number: "01", icon: UserRound, title: "Guidance layer", copy: "Onboarding, medical review and personalised education." },
  { number: "02", icon: ClipboardList, title: "Care essentials", copy: "Clinically appropriate treatment and lifestyle support." },
  { number: "03", icon: ChartNoAxesColumnIncreasing, title: "Connected tracking", copy: "Progress tracking through regular check-ins." },
  { number: "04", icon: ShieldCheck, title: "Protected delivery", copy: "Temperature-controlled delivery where required." },
] as const;

export default function Home() {
  return <div className="home-premium home-premium-31">
    <div className="home-opening-story">
      <section className="hero hero-editorial section-shell">
      <div className="hero-copy reveal">
        <p className="eyebrow">Doctor-led metabolic care</p>
        <h1>Metabolic care, <em>built around you.</em></h1>
        <p className="lede">Start with a ₹999 doctor-led assessment, or choose prescription assistance if you already have a valid prescription.</p>
        <div className="button-row">
          <Link className="button primary" href="/initial-consultation">Book Assessment <ArrowRight size={17}/></Link>
          <Link className="button secondary" href="/prescription-assistance"><LockKeyhole size={16}/>Prescription Assistance</Link>
        </div>
      </div>
      <div className="hero-visual reveal delay-1">
        <div className="image-arch"><Image className="hero-scene-image" src="/nest-metabolic-hero-kitchen-v6.png" alt="A woman smiling while measuring her waist in a bright kitchen with fresh food" fill priority sizes="100vw"/></div>
        <p className="hero-image-statement">Care for the life<br/>you&apos;re building.</p>
        <p className="hero-image-caption">Nutrition&nbsp;&nbsp;·&nbsp;&nbsp; Movement&nbsp;&nbsp;·&nbsp;&nbsp; Sleep&nbsp;&nbsp;·&nbsp;&nbsp; Clinical care</p>
      </div>
      </section>

      <section className="trust-strip" aria-label="Care principles">
        <div className="trust-track">
          {carePrinciples.map(([Icon,title,copy]) => (
            <div className="trust-item" key={title}>
              <Icon size={22}/><span><b>{title}</b><small>{copy}</small></span>
            </div>
          ))}
        </div>
      </section>

      <PatientJourneyChoice />
      <CarePathSection />
    </div>

    <div className="home-science-chapter">
      <MetabolicEcosystem />

      <section className="section glp1-editorial"><div className="section-shell split-section glp1-editorial-grid"><Glp1PathwayVisual/><div className="glp1-editorial-copy"><p className="eyebrow">Understand first</p><h2><span>Understand GLP-1 care</span><span>before deciding whether</span><span>it’s right for you.</span></h2><p>GLP-1 pathways are involved in appetite signalling, satiety, gastric emptying and glucose regulation. Where prescription treatment is appropriate, gradual titration and ongoing monitoring help clinicians review tolerability and response.</p><div className="note"><ShieldCheck size={17}/> Prescription treatment is considered only after individual clinical assessment.</div><Link className="text-link" href="/glp1-care">Explore GLP-1 Care <ArrowRight size={17}/></Link></div></div></section>
    </div>

    <div className="home-care-plans-chapter">
      <section className="section pricing-preview"><div className="section-shell"><SectionHeading eyebrow="Our care plans" title="Simple, transparent care." text="Begin with an assessment to understand your health and goals. Continue only if our care is right for you."/><CarePlanCards homepage/><Link className="text-link" href="/pricing">Compare full plan details <ArrowRight size={17}/></Link></div></section>

      <section className="section home-care-duet" aria-label="Care progression and connected care journey">
      <div className="section-shell home-care-duet-shell">
        <article className="care-duet-panel care-duet-safety" aria-labelledby="care-duet-safety-title">
          <div className="care-duet-heading"><p className="eyebrow">Safe progression</p><h2 id="care-duet-safety-title">Progress at the pace your body can safely tolerate.</h2></div>
          <div className="care-duet-safety-list">
            {safetyStages.map((stage) => <article className="care-duet-safety-step" key={stage.title}>
              <div className="care-duet-safety-image"><Image src={stage.image} alt={stage.alt} fill sizes="(max-width: 760px) 30vw, 150px"/></div>
              <span>{stage.number}</span>
              <div><h3>{stage.title}</h3><p>{stage.copy}</p></div>
            </article>)}
          </div>
          <details className="care-duet-triage"><summary>When should I contact my doctor?</summary><div><p><b>Clinician review:</b> persistent, worsening or concerning symptoms.</p><p><b>Urgent help:</b> severe symptoms or feeling acutely unwell.</p></div></details>
        </article>

        <article className="care-duet-panel care-duet-journey" aria-labelledby="care-duet-journey-title">
          <Image className="care-duet-journey-image" src="/nest-care-journey-cinematic-v1.png" alt="A smartphone beside an insulated medical delivery case and an unbranded injection pen in a bright home" fill sizes="(max-width: 780px) 100vw, 50vw"/>
          <div className="care-duet-journey-scrim" aria-hidden="true"/>
          <div className="care-duet-journey-content">
            <div className="care-duet-heading"><p className="eyebrow">The care journey</p><h2 id="care-duet-journey-title">Your care shouldn’t arrive like an ordinary parcel.</h2><p>From expert guidance to secure delivery, each step stays connected and clear.</p></div>
            <div className="care-duet-journey-list">
              {welcomeStages.map(({ number, icon: Icon, title, copy }) => <div className="care-duet-journey-step" key={title}>
                <span><Icon size={21} aria-hidden="true"/></span>
                <div><small>{number}</small><h3>{title}</h3><p>{copy}</p></div>
              </div>)}
            </div>
            <Link className="button primary" href="/how-it-works">See How It Works <ArrowRight size={17}/></Link>
            <p className="fineprint">Services and contents depend on your care plan and clinical needs. Medication is supplied only when prescribed.</p>
          </div>
        </article>
      </div>
      </section>
    </div>

    <ClinicianTrustSection />

    <SocialProofSection />

    <section className="section-shell faq-section"><SectionHeading eyebrow="Questions, answered" title="Clarity before you begin."/><FAQAccordion items={faqs}/></section>
    <FinalCTA/>
  </div>;
}
