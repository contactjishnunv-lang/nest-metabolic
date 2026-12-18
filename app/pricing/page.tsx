import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, FileCheck2, PackageCheck, ReceiptIndianRupee, ShieldCheck, Stethoscope } from "lucide-react";
import { CarePlanCards } from "@/components/care-plans";
import { MedicineCostCalculator, MedicinePriceComparison } from "@/components/medicine-price-comparison";
import { initialConsultation } from "@/lib/care-plans";

export const metadata: Metadata = { title: "Pricing" };

export default function Page() {
  return <>
    <section className="page-hero pricing-page-hero">
      <Image
        className="pricing-page-hero-image"
        src="/pricing-care-hero-clean.png"
        alt="A person resting after exercise in a bright, calm wellness space"
        fill
        priority
        sizes="100vw"
      />
      <div className="pricing-page-hero-overlay" aria-hidden="true" />
      <div className="section-shell pricing-page-hero-inner">
        <p className="eyebrow">Transparent care pricing</p>
        <h1>Begin With an Assessment. Continue With Care That Fits You.</h1>
        <p className="lede">Pay for the standalone Initial Metabolic Assessment first. Choose ongoing care only after the appropriate clinical steps are complete.</p>
      </div>
    </section>

    <section className="section pricing-consultation-section" aria-labelledby="initial-consultation-title">
      <Image
        className="pricing-consultation-background"
            src="/pricing-assessment-telemedicine-clean.png"
        alt=""
        fill
        sizes="100vw"
      />
      <div className="pricing-consultation-overlay" aria-hidden="true" />
      <div className="section-shell pricing-consultation-grid">
        <article className="pricing-consultation-card">
          <div className="pricing-step-label">Begin here</div>
          <div><p className="eyebrow">Initial Metabolic Assessment</p><h2 id="initial-consultation-title">A genuine standalone medical service.</h2><p>Review your history, current medicines, available reports and metabolic-health needs with an appropriately registered medical practitioner.</p></div>
          <div className="pricing-consultation-price"><strong>₹{initialConsultation.price}</strong><span>One time</span></div>
          <ul><li><Check/>Initial doctor consultation</li><li><Check/>Independent clinical assessment and next-step guidance</li><li><Check/>No membership obligation or treatment guarantee</li></ul>
          <Link className="button primary" href="/initial-consultation">View Assessment <ArrowRight size={17}/></Link>
        </article>
        <div className="pricing-credit-explainer">
          <span><ReceiptIndianRupee/></span>
          <h3>Legacy policies are under review</h3>
          <p>The former ₹999 service referenced a membership credit and a limited results review. Those policies have not been transferred automatically to the ₹499 doctor consultation.</p>
          <p>No credit, discount or included results-review service should be assumed unless the founder, clinical, legal and accounting teams approve and publish a new policy.</p>
          <p>The ₹99 clinical pharmacist review is always separate and is never credited toward this consultation or a care membership.</p>
          <small>Pricing is visible for planning. Unapproved legacy benefits are not included in the calculations below.</small>
        </div>
      </div>
    </section>

    <MedicineCostCalculator />

    <section className="section pricing-plans-section" aria-labelledby="care-plans-title">
      <Image className="pricing-plans-background" src="/pricing-care-options-background.png" alt="" fill sizes="100vw" />
      <Image className="pricing-plans-dumbbells" src="/pricing-care-dumbbells-overlay.png" alt="" width={578} height={337} sizes="(max-width: 1170px) 118px, (max-width: 1770px) 20vw, 300px" />
      <div className="pricing-plans-overlay" aria-hidden="true" />
      <div className="section-shell pricing-plans-shell">
        <div className="pricing-section-heading">
          <div><p className="eyebrow">Optional continuing care</p><h2 id="care-plans-title">Choose a support period after consultation.</h2></div>
          <p className="lede">Full program prices remain visible. No consultation or clinical pharmacist review credit is assumed.</p>
        </div>
        <CarePlanCards pricingShowcase />
      </div>
    </section>

    <MedicinePriceComparison />

    <section className="section-shell medicine-cost-guide" aria-labelledby="medicine-cost-guide-title">
      <div className="medicine-cost-guide-copy">
        <p className="eyebrow">Medication cost education</p>
        <h2 id="medicine-cost-guide-title">Understand your medication costs.</h2>
        <p className="lede">Treatment costs depend on the medicine prescribed, strength, pack, pharmacy pricing and whether medication is clinically appropriate.</p>
        <div className="medicine-cost-principles">
          <article><span>01</span><div><h3>Compare exact products</h3><p>Strength, formulation, device and pack size must match before prices can be meaningfully compared.</p></div></article>
          <article><span>02</span><div><h3>Use a four-week reference</h3><p>Weekly injectables are normalized to 28 days. This is not presented as an exact calendar-month cost.</p></div></article>
          <article><span>03</span><div><h3>Respect pack behavior</h3><p>Vials, pens and daily tablets require verified pack-use information. A vial is never assumed to contain four usable doses.</p></div></article>
          <article><span>04</span><div><h3>Wait for the pharmacy quote</h3><p>The licensed pharmacy confirms the exact item, availability, price, invoice, delivery and any cold-chain requirements.</p></div></article>
        </div>
      </div>
      <figure className="medicine-cost-guide-visual">
        <Image src="/nest-medication-review-editorial.png" alt="A clinician carefully reviewing medication information" fill sizes="(max-width: 800px) 100vw, 43vw"/>
        <figcaption><ShieldCheck/><span><b>Price never determines suitability</b><small>A qualified prescriber makes clinical decisions independently.</small></span></figcaption>
      </figure>
    </section>

    <section className="section medicine-quote-gate" aria-labelledby="medicine-quote-gate-title"><div className="section-shell medicine-quote-gate-inner">
      <div><p className="eyebrow">Product-specific pricing</p><h2 id="medicine-quote-gate-title">A quote begins after verification, not with a public brand catalogue.</h2><p>Public prescription-drug comparisons remain unpublished pending legal review. Historical research values are restricted and are not current pharmacy offers.</p></div>
      <ol><li><FileCheck2/><span><b>Prescription scope confirmed</b><small>The exact medicine, strength and quantity must be verified.</small></span></li><li><PackageCheck/><span><b>Licensed pharmacy quotation</b><small>MRP, selling price, availability and delivery come from the dispensing pharmacy.</small></span></li><li><ShieldCheck/><span><b>Authorized patient access</b><small>Checkout stays locked until all applicable clinical and pharmacy gates pass.</small></span></li></ol>
      <Link className="button secondary" href="/prescription-assistance">View Prescription Assistance <ArrowRight size={17}/></Link>
    </div></section>

    <section className="section-shell pricing-principles" aria-labelledby="pricing-principles-title">
      <div className="pricing-principles-copy">
        <p className="eyebrow">How payment is separated</p>
        <h2 id="pricing-principles-title">Care and medicine are not the same transaction.</h2>
        <p className="lede">ObeNext care fees cover the services listed in your plan. If medicine is prescribed, an independent licensed pharmacy verifies the prescription, confirms availability and issues its own final price.</p>
      </div>
      <div className="pricing-principle-list">
        <div><span><Stethoscope size={20}/></span><div><b>ObeNext care fee</b><p>Coordinated consultations, plans, follow-ups and listed support.</p></div></div>
        <div><span><ReceiptIndianRupee size={20}/></span><div><b>Pharmacy payment</b><p>Medicine cost, availability, invoice and lawful fulfillment are handled separately by the licensed pharmacy.</p></div></div>
        <div><span><ShieldCheck size={20}/></span><div><b>Clinical independence</b><p>Joining a plan does not guarantee a prescription or a particular treatment.</p></div></div>
      </div>
    </section>

    <section className="section pricing-prescription-callout">
      <div className="section-shell pricing-prescription-inner">
        <div><p className="eyebrow">Already prescribed?</p><h2>You do not need an ObeNext membership to request prescription assistance.</h2></div>
        <div><p>See how affordability preferences, pharmacy verification and any required prescriber authorization remain separate and clearly gated.</p><Link className="button secondary" href="/prescription-assistance">Explore Prescription Assistance <ArrowRight size={17}/></Link></div>
      </div>
    </section>
  </>;
}
