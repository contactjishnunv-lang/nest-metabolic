"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, FileCheck2, FileText, LockKeyhole, ShieldCheck, Store, UserRoundCheck } from "lucide-react";

const steps = ["Prescription", "Medicine", "Preferences", "Compare", "Request", "Review"] as const;

const options = [
  {
    id: "prescribed",
    title: "Exact prescribed product",
    status: "Closest match to uploaded prescription",
    price: "Price pending pharmacy confirmation",
    details: ["Exact product review", "Stock not yet checked", "Final price issued by pharmacy"],
  },
  {
    id: "alternative",
    title: "Potential lower-cost option",
    status: "May require prescriber authorization",
    price: "Indicative comparison only",
    details: ["Not confirmed as interchangeable", "Pharmacy review required", "Checkout remains locked"],
  },
] as const;

export function PrescriptionAssistanceDemo() {
  const [step, setStep] = useState(0);
  const [fileName, setFileName] = useState("");
  const [medicineKnown, setMedicineKnown] = useState("");
  const [preference, setPreference] = useState("");
  const [selection, setSelection] = useState("");
  const canContinue = [Boolean(fileName), Boolean(medicineKnown), Boolean(preference), Boolean(selection), true, true][step];

  const next = () => {
    if (canContinue) setStep((value) => Math.min(steps.length - 1, value + 1));
  };

  return (
    <section className="section-shell prescription-demo" aria-labelledby="prescription-demo-title">
      <div className="prescription-demo-intro">
        <p className="eyebrow">Interactive demonstration</p>
        <h2 id="prescription-demo-title">See how a request would move through independent review.</h2>
        <p className="lede">This interface demonstrates the sequence only. No prescription, health information, request or payment is uploaded, stored or sent.</p>
      </div>

      <div className="prescription-demo-layout">
        <aside className="prescription-step-rail" aria-label="Prescription assistance steps">
          {steps.map((label, index) => (
            <button type="button" key={label} disabled={index > step} className={index === step ? "is-current" : index < step ? "is-complete" : ""} onClick={() => index <= step && setStep(index)}>
              <span>{index < step ? <Check size={15}/> : index + 1}</span><b>{label}</b>
            </button>
          ))}
          <div className="prescription-demo-lock"><LockKeyhole size={18}/><span><b>Demo only</b><small>No data leaves this browser view.</small></span></div>
        </aside>

        <div className="prescription-workspace">
          <div className="prescription-workspace-meta"><span>Step {step + 1} of {steps.length}</span><strong>{steps[step]}</strong></div>

          {step === 0 && <div className="prescription-step-content">
            <div className="prescription-step-icon"><FileText/></div>
            <h3>Start with your existing prescription.</h3>
            <p>For this demonstration, choose a sample file state. A production upload would require secure storage, consent, access controls and verified pharmacy integrations.</p>
            <div className="demo-upload" role="group" aria-label="Demonstration prescription upload">
              <FileCheck2 size={28}/><div><b>{fileName || "No sample selected"}</b><small>PDF, JPG or PNG in a future secure service</small></div>
              <button className="button secondary" type="button" onClick={() => setFileName("sample-prescription.pdf")}>Use sample file</button>
            </div>
          </div>}

          {step === 1 && <div className="prescription-step-content">
            <div className="prescription-step-icon"><FileCheck2/></div>
            <h3>Do you know the medicine written on it?</h3>
            <p>The patient can provide context, but pharmacy staff must verify the prescription itself.</p>
            <div className="prescription-choice-grid">
              {["Yes, I know the medicine", "I need help identifying it"].map((value) => <button type="button" className={medicineKnown === value ? "is-selected" : ""} onClick={() => setMedicineKnown(value)} key={value}>{value}</button>)}
            </div>
          </div>}

          {step === 2 && <div className="prescription-step-content">
            <div className="prescription-step-icon"><ShieldCheck/></div>
            <h3>What matters most for this request?</h3>
            <p>Preferences help organize a review. They do not authorize a medicine change.</p>
            <div className="prescription-choice-grid">
              {["Exact prescribed product", "Explore potential lower-cost options", "I need pharmacy guidance"].map((value) => <button type="button" className={preference === value ? "is-selected" : ""} onClick={() => setPreference(value)} key={value}>{value}</button>)}
            </div>
          </div>}

          {step === 3 && <div className="prescription-step-content">
            <div className="prescription-step-icon"><Store/></div>
            <h3>Record a preferred option for review.</h3>
            <p className="demo-notice">Fictional comparison data. No product has been verified, recommended, priced or approved.</p>
            <div className="medicine-comparison">
              {options.map((option) => <button type="button" key={option.id} className={selection === option.id ? "is-selected" : ""} onClick={() => setSelection(option.id)}>
                <span className="medicine-option-radio" aria-hidden="true"/>
                <small>{option.status}</small><b>{option.title}</b><strong>{option.price}</strong>
                <ul>{option.details.map((detail) => <li key={detail}><Check size={14}/>{detail}</li>)}</ul>
              </button>)}
            </div>
          </div>}

          {step === 4 && <div className="prescription-step-content">
            <div className="prescription-step-icon"><UserRoundCheck/></div>
            <h3>Your preference is ready for pharmacy review.</h3>
            <p>You have selected <b>{selection === "alternative" ? "a potential lower-cost option" : "the exact prescribed product"}</b>. This records a preference only.</p>
            <div className="verification-gates">
              <div className="is-ready"><Check/><span><b>Patient preference</b><small>Ready to submit in a future secure service</small></span></div>
              <div><LockKeyhole/><span><b>Licensed pharmacy verification</b><small>Required before a quote or payment</small></span></div>
              <div><LockKeyhole/><span><b>Prescriber authorization</b><small>Required if a product change needs approval</small></span></div>
              <div><LockKeyhole/><span><b>Pharmacy checkout</b><small>Unavailable until all applicable checks pass</small></span></div>
            </div>
          </div>}

          {step === 5 && <div className="prescription-step-content prescription-result">
            <div className="prescription-step-icon"><Store/></div>
            <span className="demo-status">Fictional review state</span>
            <h3>Pharmacy verification would begin next.</h3>
            <p>A licensed pharmacy would verify prescription validity, product details, stock, price and lawful delivery coverage. Any required medicine change would remain blocked until appropriate prescriber authorization.</p>
            <div className="locked-checkout"><LockKeyhole/><span><b>Payment unavailable</b><small>No verified pharmacy quote has been issued.</small></span></div>
            <Link className="text-link" href="/pricing">View ObeNext care plans <ArrowRight size={17}/></Link>
          </div>}

          <div className="prescription-actions">
            <button type="button" className="button secondary" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}><ArrowLeft size={17}/> Back</button>
            {step < steps.length - 1 && <button type="button" className="button primary" disabled={!canContinue} onClick={next}>{step === 4 ? "Demonstrate Pharmacy Review" : "Continue"} <ArrowRight size={17}/></button>}
          </div>
        </div>
      </div>
    </section>
  );
}
