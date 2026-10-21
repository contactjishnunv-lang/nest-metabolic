import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Clock3, FileCheck2, ShieldCheck } from "lucide-react";
import { carePlans, getEligibleBalance, initialConsultation } from "@/lib/care-plans";
import { AssessmentEpisodeDemo } from "@/components/assessment-episode-demo";

export const metadata: Metadata = { title: "Assessment next steps" };

export default function Page() {
  return <><section className="section-shell post-consultation-shell">
    <header className="post-consultation-header">
      <div><p className="eyebrow">Post-consultation preview</p><h1>Your assessment may have another clinical step.</h1><p className="lede">See how clinician-directed tests, laboratory choice and a limited results review can fit between the initial appointment and optional continuing care.</p></div>
      <aside><FileCheck2/><div><small>Simulated appointment</small><b>Completed</b><span>Assessment episode: open</span></div></aside>
    </header>

    <div className="post-consultation-notice"><ShieldCheck/><p>This page uses fictional completion and credit data. A production balance must come from an authenticated billing record and cannot be changed here.</p></div>

    <AssessmentEpisodeDemo />

    <div className="post-membership-heading" id="membership"><p className="eyebrow">After assessment completion</p><h2>Continuing care remains your choice.</h2><p>These calculations use fictional eligible credit data. A live credit must be issued only after approved assessment completion.</p></div>
    <div className="post-choice-grid">
      {carePlans.map(plan=><article className="post-choice-card" key={plan.id}>
        <div className="post-choice-heading"><span>{plan.duration}</span><h2>{plan.name}</h2><p>{plan.summary}</p></div>
        <div className="post-choice-calculation">
          <span><small>Total program price</small><b>₹{plan.price.toLocaleString("en-IN")}</b></span>
          <span><small>Eligible consultation credit</small><b>-₹{initialConsultation.price.toLocaleString("en-IN")}</b></span>
          <span><small>Remaining payment</small><strong>₹{getEligibleBalance(plan).toLocaleString("en-IN")}</strong></span>
        </div>
        <p className="doctor-allowance"><Check/>Initial consultation counted. {plan.remainingDoctorConsultationsAfterInitial === 0 ? "No included doctor consultations remain." : `${plan.remainingDoctorConsultationsAfterInitial} included doctor consultations remain.`}</p>
        <button className="button primary is-disabled" type="button" disabled>Enrollment not enabled</button>
      </article>)}
      <article className="post-choice-card continue-only">
        <div className="post-choice-heading"><span>No membership</span><h2>Continue Without Membership</h2><p>Keep appropriate access to consultation documentation and clinically necessary next-step information.</p></div>
        <div className="continue-price"><strong>₹0</strong><span>No additional membership payment</span></div>
        <p className="doctor-allowance"><Check/>Declining membership does not invalidate a clinician&apos;s independent advice or prescription.</p>
        <Link className="button secondary" href="/portal/dashboard">View Portal Demo <ArrowRight size={17}/></Link>
      </article>
    </div>

    <footer className="post-consultation-footer"><Clock3/><p>Illustrative credit window: 14 calendar days after the assessment episode is clinically completed, including any applicable results review. Expired or previously redeemed credits must not be applied automatically.</p><Link href="/prescription-assistance">Already have an outside prescription?</Link></footer>
  </section></>;
}
