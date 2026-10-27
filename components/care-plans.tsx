import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, ClipboardPlus, FileText, Info, Leaf, ShieldCheck, Sprout } from "lucide-react";
import { carePlanExclusions, carePlans, getEligibleBalance, initialConsultation } from "@/lib/care-plans";

const initialAssessmentInclusions = [
  "Doctor-led review of your health",
  "Detailed medical history review",
  "Treatment suitability discussion",
  "Clear next-step guidance",
];

export function CarePlanCards({ compact = false, showEligibleCredit = false, homepage = false, pricingShowcase = false }: { compact?: boolean; showEligibleCredit?: boolean; homepage?: boolean; pricingShowcase?: boolean }) {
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
                {showEligibleCredit ? <p className="care-plan-showcase-credit">After an eligible ₹{initialConsultation.price} credit: <strong>₹{getEligibleBalance(plan).toLocaleString("en-IN")}</strong></p> : null}
                <Link className={`button ${isPopular ? "primary" : "secondary"}`} href="/initial-consultation">{isPopular ? "Start Nest Start" : "Continue With Nest Progress"} <ArrowRight size={16} aria-hidden="true" /></Link>
              </article>
            );
          })}
        </div>
        <div className="care-plan-showcase-note">
          <p>Credit requires a verified completed consultation and an unused, eligible billing record.</p>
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
            {showEligibleCredit && (
              <div className="care-plan-credit" aria-label={`${plan.name} simulated credit calculation`}>
                <span><small>Total program price</small><b>₹{plan.price.toLocaleString("en-IN")}</b></span>
                <span><small>Eligible consultation credit</small><b>-₹{initialConsultation.price.toLocaleString("en-IN")}</b></span>
                <span className="care-plan-balance"><small>Remaining balance</small><strong>₹{getEligibleBalance(plan).toLocaleString("en-IN")}</strong></span>
                <p>Simulation only. Credit requires a verified completed consultation and an unused, eligible billing record.</p>
              </div>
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
    <section className="section patient-journeys" aria-labelledby="patient-journeys-title">
      <div className="section-shell">
        <div className="patient-journey-heading">
          <div><p className="eyebrow">Choose your starting point</p><h2 id="patient-journeys-title">Two needs. Two clear pathways.</h2></div>
          <p className="lede">Whether you need a clinical assessment or already hold a prescription, you can start with us today and be guided to the right service from the very first step.</p>
        </div>
        <div className="patient-journey-grid">
          <article className="patient-journey-card care-journey">
            <span className="patient-journey-index"><Leaf size={16} aria-hidden="true" />Care journey</span>
            <div><h3>I want clinically guided metabolic care</h3><p>Begin with preliminary information, then book the standalone ₹999 Initial Metabolic Assessment before deciding about continuing care.</p></div>
            <Link className="button primary" href="/initial-consultation">View Initial Assessment <ArrowRight size={17} /></Link>
          </article>
          <article className="patient-journey-card prescription-journey">
            <span className="patient-journey-index"><FileText size={16} aria-hidden="true" />Existing prescription</span>
            <div><h3>I already have a prescription</h3><p>Explore the independent pharmacy-review pathway without purchasing a Nest care membership.</p></div>
            <Link className="button secondary" href="/prescription-assistance">Explore Prescription Assistance <ArrowRight size={17} /></Link>
          </article>
        </div>
      </div>
    </section>
  );
}
