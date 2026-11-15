import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check, ClipboardCheck, FileText, LockKeyhole, ReceiptIndianRupee, ShieldCheck, Stethoscope } from "lucide-react";
import { initialConsultation } from "@/lib/care-plans";

export const metadata: Metadata = { title: "Initial Metabolic Assessment" };

export default function Page() {
  return <>
    <section className="section-shell consultation-hero">
      <div className="consultation-hero-copy">
        <p className="eyebrow">A standalone first step</p>
        <h1>Start With an Initial Metabolic Assessment</h1>
        <p className="lede">Meet a registered medical practitioner, review the information available and understand whether any clinician-directed investigations or follow-up are appropriate before choosing ongoing care.</p>
        <div className="consultation-price"><strong>₹{initialConsultation.price}</strong><span>One-time assessment service</span></div>
        <div className="button-row"><Link className="button primary" href="/assessment?service=initial-consultation">Start Preliminary Information <ArrowRight size={17}/></Link><Link className="button secondary" href="#booking">View Booking Stages</Link></div>
        <p className="consultation-demo-note"><LockKeyhole size={15}/>Prototype flow: no appointment, payment or medical record will be created.</p>
      </div>
      <div className="consultation-hero-visual">
        <Image src="/nest-clinician-editorial.png" alt="Clinician reviewing information during a private consultation" fill priority sizes="(max-width: 800px) 100vw, 46vw"/>
      </div>
    </section>

    <section className="section consultation-credit-band">
      <div className="section-shell consultation-credit-inner">
        <span><ReceiptIndianRupee/></span>
        <div><h2>Your consultation stands on its own.</h2><p>The ₹499 service is an independent doctor consultation. Laboratory charges, additional appointments and any later results-review service are separate unless a future approved policy explicitly states otherwise.</p></div>
      </div>
    </section>

    <section className="section-shell consultation-details">
      <figure className="consultation-details-visual">
        <Image src="/nest-treatment-planning-editorial.png" alt="A practitioner discussing a care plan with a patient" fill sizes="(max-width: 760px) 100vw, 44vw"/>
      </figure>
      <div className="consultation-includes">
        <p className="eyebrow">Inside the assessment</p>
        <h2>A focused review of your health</h2>
        <p className="consultation-section-intro">Your practitioner listens first, reviews the information that matters and explains what may be appropriate for you.</p>
        <div className="consultation-review-list">
          <article>
            <span><ClipboardCheck size={20}/></span>
            <div><h3>Your health and medicines</h3><p>Discuss your medical history, current medicines and the support you are looking for.</p></div>
          </article>
          <article>
            <span><Stethoscope size={20}/></span>
            <div><h3>Your metabolic health</h3><p>Receive an appropriate assessment from a registered medical practitioner.</p></div>
          </article>
          <article>
            <span><FileText size={20}/></span>
            <div><h3>Your options and next steps</h3><p>Review suitable approaches, consultation notes and any prescription that is clinically appropriate.</p></div>
          </article>
        </div>
        <aside className="consultation-boundaries">
          <ShieldCheck size={22}/>
          <div><h3>Clinical decisions remain independent</h3><p>Payment does not guarantee GLP-1 treatment, a prescription, membership eligibility or a particular recommendation.</p></div>
        </aside>
      </div>
    </section>

    <section className="section consultation-process" id="booking" aria-labelledby="consultation-process-title">
      <div className="section-shell consultation-process-layout">
        <div className="consultation-process-copy">
          <div className="section-heading"><p className="eyebrow">Booking preview</p><h2 id="consultation-process-title">A clear path to the appointment</h2><p className="lede">Scheduling and payment are not connected in this prototype. No doctor availability or confirmed booking is invented.</p></div>
          <ol className="consultation-process-list">
            <li><span aria-hidden="true">1</span><div><h3>Complete preliminary information</h3><p>Share relevant history, current medicines and whether laboratory reports are available.</p></div></li>
            <li><span aria-hidden="true">2</span><div><h3>Review the ₹499 service</h3><p>See what is included and which investigations, follow-up appointments or other services remain separate.</p></div></li>
            <li><span aria-hidden="true">3</span><div><h3>Choose verified availability</h3><p>Times appear only after an approved scheduling service and verified practitioner availability are connected.</p></div></li>
            <li><span aria-hidden="true">4</span><div><h3>Review terms and payment</h3><p>Operational booking requires approved consent, privacy, cancellation, refund and payment processes.</p></div></li>
            <li><span aria-hidden="true">5</span><div><h3>Prepare for the appointment</h3><p>Keep useful records nearby if available. Missing reports do not automatically prevent consultation.</p></div></li>
          </ol>
          <div className="booking-disabled-action"><CalendarDays/><div><b>Live appointment availability is not connected</b><p>This demonstration cannot reserve a time or collect payment.</p></div><button type="button" disabled><Check/> Booking unavailable</button></div>
        </div>
        <figure className="consultation-process-visual">
          <div className="consultation-process-image-frame"><Image src="/nest-assessment-editorial.png" alt="A patient completing a short health screening at home" fill sizes="(max-width: 760px) 100vw, 42vw"/></div>
          <figcaption>Complete the short screening privately, at your own pace.</figcaption>
        </figure>
      </div>
    </section>

    <section className="section-shell consultation-terms">
      <div><h2>Important service notes</h2><p>Cancellation, rescheduling, refund, consent and privacy terms require final legal and operational approval before a live booking service is enabled.</p></div>
      <div className="consultation-term-list">
        <p><b>Professional information</b><span>Practitioner identity, registration and availability will be shown only after verification.</span></p>
        <p><b>Legacy policy review</b><span>No membership credit or included results-review policy has been approved for the ₹499 consultation. The former ₹999 arrangements require a separate founder decision.</span></p>
        <p><b>Privacy</b><span>This prototype does not submit or retain health information, appointment details or payment data.</span></p>
      </div>
    </section>
  </>;
}
