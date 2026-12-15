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
    icon: Pill,
    title: "Metabolic & GLP-1 Review",
    price: "₹99",
    description: "A guided questionnaire and a short clinical pharmacist discussion on metabolic health and GLP-1 therapy considerations, to help you prepare for a doctor consultation.",
    supportingText: "Prepare for your next step.",
    disclaimer: "This is not a doctor consultation. It does not determine treatment eligibility, provide a prescription or guarantee access to medication. Any medicine is provided only after a doctor's consultation and prescription.",
    href: "/glp1-review",
    cta: "Start Your Review",
  },
  {
    id: "doctor-consultation",
    icon: Stethoscope,
    title: "Initial Doctor Consultation",
    price: "₹499",
    description: "Independent doctor-led consultation for metabolic and endocrine health concerns, including weight, diabetes, thyroid, PCOS and GLP-1 therapy.",
    supportingText: "Speak directly with a doctor.",
    href: "/initial-consultation",
    cta: "Book Doctor Consultation",
  },
  {
    id: "prescription-assistance",
    icon: FileText,
    title: "I already have a prescription",
    description: "Get independent licensed-pharmacy review and quotation support for a valid prescription, including GLP-1 and other metabolic or endocrine medicines, without purchasing an ObeNext care membership.",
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
                <Link className={`button ${isPopular ? "primary" : "secondary"}`} href="/initial-consultation">{isPopular ? "Start ObeNext Start" : "Continue With ObeNext Progress"} <ArrowRight size={16} aria-hidden="true" /></Link>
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
          <p className="eyebrow">ObeNext · Getting Started</p>
          <h2 id="patient-journeys-title">Not sure where to begin?</h2>
          <p className="lede">Get the right guidance for your metabolic and endocrine health goals. From initial assessments and doctor consultations to lifestyle support and treatment guidance, take your next step with confidence.</p>
          <ul className="patient-pathways-tags" aria-label="Areas of care"><li>Metabolic</li><li>Endocrine</li><li>GLP-1</li></ul>
        </div>
        <div className="patient-pathways-grid">
          {patientPathways.map((pathway) => {
            const Icon = pathway.icon;
            return (
              <article className="patient-pathway-card patient-pathway-card--standard" key={pathway.id}>
                <span className="patient-pathway-icon" aria-hidden="true"><Icon size={34} strokeWidth={1.7} /></span>
                <div className="patient-pathway-copy">
                  <h3>{pathway.title}</h3>
                  {"price" in pathway ? <strong className="patient-pathway-price">{pathway.price}</strong> : null}
                  <p>{pathway.description}</p>
                  {"supportingText" in pathway ? <small>{pathway.supportingText}</small> : null}
                  {"disclaimer" in pathway ? <p className="patient-pathway-disclaimer">{pathway.disclaimer}</p> : null}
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
