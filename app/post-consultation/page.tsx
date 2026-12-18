import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, FileCheck2, ShieldCheck } from "lucide-react";
import { CARE_PLAN_SUPPORT, carePlans } from "@/lib/care-plans";
import { AssessmentEpisodeDemo } from "@/components/assessment-episode-demo";

export const metadata: Metadata = { title: "Assessment next steps" };

export default function Page() {
  return <section className="section-shell post-consultation-shell">
    <header className="post-consultation-header">
      <div><p className="eyebrow">Post-consultation preview</p><h1>Your consultation may have another clinical step.</h1><p className="lede">See how clinician-directed investigations, laboratory choice and separately approved follow-up can fit before optional continuing care.</p></div>
      <aside><FileCheck2/><div><small>Simulated appointment</small><b>Completed</b><span>Follow-up scope: pending</span></div></aside>
    </header>

    <div className="post-consultation-notice"><ShieldCheck/><p>This page uses fictional information. The former ₹999 credit and limited results-review policies have not been transferred to the ₹499 consultation.</p></div>
    <AssessmentEpisodeDemo />

    <div className="post-membership-heading" id="membership"><p className="eyebrow">Optional continuing care</p><h2>Continuing care remains your choice.</h2><p>The full membership prices are shown below. No clinical pharmacist review or doctor-consultation credit is assumed.</p></div>
    <div className="post-choice-grid">
      {carePlans.map((plan) => <article className="post-choice-card" key={plan.id}>
        <div className="post-choice-heading"><span>{plan.duration}</span><h2>{plan.name}</h2><p>{plan.summary} Includes {CARE_PLAN_SUPPORT}.</p></div>
        <div className="post-choice-calculation">
          <span><small>Full program price</small><strong>₹{plan.price.toLocaleString("en-IN")}</strong></span>
          <span><small>Consultation credit assumed</small><b>₹0</b></span>
          <span><small>Payment before separate costs</small><strong>₹{plan.price.toLocaleString("en-IN")}</strong></span>
        </div>
        <p className="doctor-allowance"><Check/>Included doctor-consultation allowances start with the membership. A separate prior consultation is not counted twice.</p>
        <button className="button primary is-disabled" type="button" disabled>Enrollment not enabled</button>
      </article>)}
      <article className="post-choice-card continue-only">
        <div className="post-choice-heading"><span>No membership</span><h2>Continue Without Membership</h2><p>Keep appropriate access to consultation documentation and clinically necessary next-step information.</p></div>
        <div className="continue-price"><strong>₹0</strong><span>No additional membership payment</span></div>
        <p className="doctor-allowance"><Check/>Declining membership does not invalidate a clinician&apos;s independent advice or prescription.</p>
        <Link className="button secondary" href="/portal/dashboard">View Portal Demo <ArrowRight size={17}/></Link>
      </article>
    </div>

    <footer className="post-consultation-footer"><ShieldCheck/><p>Membership credit and results-review scope remain unresolved founder decisions. No automatic benefit is represented in this demonstration.</p><Link href="/prescription-assistance">Already have an outside prescription?</Link></footer>
  </section>;
}
