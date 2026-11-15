import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ClipboardPlus, FileText, Info, Leaf, Pill, ShieldCheck, Sprout, Stethoscope } from "lucide-react";
import { carePlanExclusions, carePlans, initialConsultation } from "@/lib/care-plans";

const initialAssessmentInclusions = [
  "Doctor-led review of your health",
  "Detailed medical history review",
  "Treatment suitability discussion",
  "Clear next-step guidance",
];

const patientPathways = [
  {
    id: "glp1-review",
    tone: "review",
    icon: Pill,
    title: "GLP1 Expert Review",
    price: "₹99",
    description: "Guided health questionnaire and a short pharmacist discussion to help you understand medication-related considerations before a medical consultation.",
    supportingText: "Prepare for your next step.",
    href: "/glp1-review",
    cta: "Explore GLP-1 Review",
  },
  {
    id: "doctor-consultation",
    tone: "doctor",
    icon: Stethoscope,
    title: "Initial Doctor Consultation",
    price: "₹499",
    description: "Independent doctor-led consultation for metabolic and endocrine health concerns.",
    supportingText: "Speak directly with a doctor.",
    href: "/initial-consultation",
    cta: "Book Doctor Consultation",
  },
  {
    id: "prescription-assistance",
    tone: "prescription",
    icon: FileText,
    title: "I already have a prescription",
    description: "Get independent licensed-pharmacy review and quotation support for a valid prescription, without purchasing a Nest care membership.",
    href: "/prescription-assistance",
    cta: "Explore Prescription Assistance",
  },
] as const;

export function CarePlanCards({ compact = false, homepage = false, pricingShowcase = false }: { compact?: boolean; homepage?: boolean; pricingShowcase?: boolean }) {
  if (homepage) {
    return (
      <div className="care-plan-wrap care-plan-homepage">
        <div className="care-plan-grid">
          <article className="care-plan-card care-plan-card-assessment">
            <div className="care-plan-topline"><span>One time</span></div>
            <span className="care-plan-icon" aria-hidden="true"><ClipboardPlus size={25} /></span>
            <h3>{initialConsultation.name}</h3>
            <p>A comprehensive review to understand your health, discuss your goals and determine whether our care is right for you.</p>
            <ul className="care-plan-inclusions">
              {initialAssessmentInclusions.map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}
            </ul>
            <div className="care-plan-price"><strong>₹{initialConsultation.price}</strong></div>
            <p className="care-plan-equivalent">One-time payment</p>
            <Link className="button secondary" href="/initial-consultation">Get Started <ArrowRight size={17} aria-hidden="true" /></Link>
          </article>
          {carePlans.map((plan) => {
            const isRecommended = plan.id === "progress";
            return (
              <article className={`care-plan-card${isRecommended ? " is-recommended" : ""}`} key={plan.id}>
                <div className="care-plan-topline">
                  <span>{plan.duration}</span>
                  {isRecommended ? <strong className="care-plan-badge">Most chosen</strong> : null}
                </div>
                {!isRecommended ? <span className="care-plan-icon care-plan-icon-blue" aria-hidden="true"><Sprout size={25} /></span> : null}
                {isRecommended ? <Image className="care-plan-botanical" src="/nest-plan-botanical-v1.png" alt="" width={176} height={264} aria-hidden="true" /> : null}
                <h3>{plan.name}</h3>
                <p>{plan.id === "start" ? "A focused first month to begin your personalised metabolic care journey." : "Three months of structured support to help you build momentum and see meaningful progress."}</p>
                <ul className="care-plan-inclusions">
                  {plan.inclusions.slice(0, isRecommended ? 6 : 4).map((item) => <li key={item}><Check size={16} aria-hidden="true" />{item}</li>)}
                </ul>
                <div className="care-plan-price"><strong>₹{plan.price.toLocaleString("en-IN")}</strong><span>/ {plan.duration}</span></div>
                {isRecommended ? <p className="care-plan-equivalent">Equivalent to ₹{plan.monthlyEquivalent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} per month</p> : <p className="care-plan-equivalent">Full program price</p>}
                <Link className={`button ${isRecommended ? "primary" : "secondary"}`} href="/initial-consultation">Get Started <ArrowRight size={17} aria-hidden="true" /></Link>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  if (pricingShowcase) {
    return (
      <div className="care-plan-showcase-wrap">
        <div className="care-plan-showcase-grid">
          <article className="care-plan-showcase-card">
            <span className="care-plan-showcase-icon" aria-hidden="true"><ClipboardPlus size={25} /></span>
            <h3>Initial Assessment</h3>
            <p className="care-plan-showcase-duration">One time</p>
            <div className="care-plan-showcase-price"><strong>₹{initialConsultation.price}</strong></div>
            <p>A doctor-led metabolic review to understand your health profile and appropriate next steps.</p>
            <ul>
              {initialAssessmentInclusions.slice(0, 3).map((item) => <li key={item}><Check size={15} aria-hidden="true" />{item}</li>)}
            </ul>
            <Link className="button secondary" href="/initial-consultation">Get Started <ArrowRight size={16} aria-hidden="true" /></Link>
          </article>

          {carePlans.map((plan) => {
            const isPopular = plan.id === "start";
            return (
              <article className={`care-plan-showcase-card${isPopular ? " is-popular" : ""}`} key={plan.id}>
                {isPopular ? <span className="care-plan-showcase-badge">Most popular</span> : null}
                <span className="care-plan-showcase-icon" aria-hidden="true">{isPopular ? <Sprout size={25} /> : <Leaf size={25} />}</span>
                <h3>{plan.name}</h3>
                <p className="care-plan-showcase-duration">{plan.duration}</p>
                <div className="care-plan-showcase-price"><strong>₹{plan.price.toLocaleString("en-IN")}</strong><span>/ {plan.duration}</span></div>
                <p>{plan.summary}</p>
                <ul>
                  {plan.inclusions.slice(0, 4).map((item) => <li key={item}><Check size={15} aria-hidden="true" />{item}</li>)}
                </ul>
                <Link className={`button ${isPopular ? "primary" : "secondary"}`} href="/initial-consultation">{isPopular ? "Start Nest Start" : "Continue With Nest Progress"} <ArrowRight size={16} aria-hidden="true" /></Link>
              </article>
            );
          })}
        </div>
        <div className="care-plan-showcase-note">
          <p>No consultation credit is assumed. Any future credit policy requires separate founder, legal and accounting approval.</p>
          <p><ShieldCheck size={16} aria-hidden="true" />A care membership does not guarantee that a GLP-1 medicine or any other prescription treatment will be recommended.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`care-plan-wrap${compact ? " is-compact" : ""}`}>
      <div className="care-plan-grid">
        {carePlans.map((plan) => (
          <article className="care-plan-card" key={plan.id}>
            <div className="care-plan-topline">
              <span>{plan.duration}</span>
              <strong>{plan.totalDoctorConsultations} doctor {plan.totalDoctorConsultations === 1 ? "consultation" : "consultations"}</strong>
            </div>
            <h3>{plan.name}</h3>
            <p>{plan.summary}</p>
            <div className="care-plan-price">
              <strong>₹{plan.price.toLocaleString("en-IN")}</strong>
              <span>/ {plan.duration}</span>
            </div>
            {plan.id === "progress" && (
              <p className="care-plan-equivalent">Equivalent to ₹{plan.monthlyEquivalent.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} per month</p>
            )}
            {!compact && (
              <ul className="care-plan-inclusions">
                {plan.inclusions.map((item) => <li key={item}><Check size={17} aria-hidden="true" />{item}</li>)}
              </ul>
            )}
            <Link className="button primary" href="/initial-consultation">
            Begin With Assessment <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </article>
        ))}
      </div>
      {!compact && (
        <div className="care-plan-exclusions">
          <div><Info size={19} aria-hidden="true" /><strong>Not included in either care fee</strong></div>
          <p>{carePlanExclusions.join(", ")}</p>
          <p className="care-plan-safety"><ShieldCheck size={17} aria-hidden="true" />A care membership does not guarantee that a GLP-1 medicine or any other prescription treatment will be recommended.</p>
        </div>
      )}
    </div>
  );
}

export function PatientJourneyChoice() {
  return (
    <section id="getting-started" className="section patient-journeys patient-pathways" aria-labelledby="patient-journeys-title">
      <div className="section-shell">
        <div className="patient-pathways-intro">
          <p className="eyebrow">Nest Metabolic · Getting Started</p>
          <h2 id="patient-journeys-title">Not sure where to begin?</h2>
          <p className="lede">Start with a GLP-1-focused pharmacist review, speak directly with a qualified doctor, or get support if you already have a prescription.</p>
        </div>
        <div className="patient-pathways-grid">
          {patientPathways.map((pathway) => {
            const Icon = pathway.icon;
            return (
              <article className={`patient-pathway-card patient-pathway-card--${pathway.tone}`} key={pathway.id}>
                <span className="patient-pathway-icon" aria-hidden="true"><Icon size={34} strokeWidth={1.7} /></span>
                <div className="patient-pathway-copy">
                  <h3>{pathway.title}</h3>
                  {"price" in pathway ? <strong className="patient-pathway-price">{pathway.price}</strong> : null}
                  <p>{pathway.description}</p>
                  {"supportingText" in pathway ? <small>{pathway.supportingText}</small> : null}
                </div>
                <Link className="button patient-pathway-cta" href={pathway.href}>
                  <span>{pathway.cta}</span><ArrowRight size={18} aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
