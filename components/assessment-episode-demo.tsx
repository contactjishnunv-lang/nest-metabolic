"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, CircleAlert, Clock3, FileCheck2, FlaskConical, Hospital, ShieldCheck, Stethoscope } from "lucide-react";
import { LaboratorySelection } from "@/components/laboratory-selection";

type Outcome = "complete" | "tests" | "referral" | "urgent";
type TestStage = "request" | "awaiting" | "submitted" | "review" | "completed";

const outcomes = [
  { id: "complete", label: "Assessment can be completed", icon: Check },
  { id: "tests", label: "Additional tests indicated", icon: FlaskConical },
  { id: "referral", label: "In-person or specialist review", icon: Hospital },
  { id: "urgent", label: "Urgent clinical action", icon: CircleAlert },
] as const;

const stages: { id: TestStage; label: string }[] = [
  { id: "request", label: "Doctor request" },
  { id: "awaiting", label: "Tests pending" },
  { id: "submitted", label: "Results submitted" },
  { id: "review", label: "Doctor review" },
  { id: "completed", label: "Assessment complete" },
];

export function AssessmentEpisodeDemo() {
  const [outcome, setOutcome] = useState<Outcome>("tests");
  const [stage, setStage] = useState<TestStage>("request");
  const stageIndex = stages.findIndex((item) => item.id === stage);

  const chooseOutcome = (next: Outcome) => {
    setOutcome(next);
    setStage(next === "complete" ? "completed" : "request");
  };

  return <div className="episode-demo">
    <div className="episode-demo-banner"><ShieldCheck/><p><b>Safe workflow demonstration.</b> The controls below preview fictional clinical states. They do not order tests, submit results, create records or authorize care.</p></div>

    <section className="episode-status-card" aria-labelledby="episode-status-title">
      <div className="episode-status-heading"><div><p className="eyebrow">Two connected records</p><h2 id="episode-status-title">The appointment can finish while the assessment remains open.</h2></div><span><Stethoscope/><small>Appointment</small><b>Completed</b></span></div>
      <div className="episode-status-line"><span><small>Assessment episode</small><b>{stage === "completed" ? "Clinical assessment completed" : stage === "review" ? "Awaiting doctor review" : stage === "submitted" ? "Results submitted" : outcome === "tests" ? "Awaiting laboratory tests" : "Clinician decision recorded"}</b></span><p>Only an authorized clinician can complete a clinical assessment or results review in a production service.</p></div>
    </section>

    <section className="clinician-outcome-panel" aria-labelledby="clinician-outcome-title">
      <div className="clinician-outcome-intro"><p className="eyebrow">Clinician workspace concept</p><h2 id="clinician-outcome-title">Choose a fictional post-consultation outcome.</h2><p>This preview shows how each authorized decision gives the patient a clear next step. No medical eligibility is calculated automatically.</p></div>
      <div className="clinician-outcome-grid">{outcomes.map(({ id, label, icon: Icon }) => <button key={id} type="button" className={outcome === id ? "is-active" : ""} aria-pressed={outcome === id} onClick={() => chooseOutcome(id)}><Icon/><span>{label}</span></button>)}</div>
      <details className="clinician-capabilities"><summary><ShieldCheck/> Authorized clinician capabilities</summary><div>
        <article><h3>Investigation and review</h3><p>View authorized reports, request specific investigations, ask for clarification and document whether further tests are needed.</p></article>
        <article><h3>Clinical responsibility</h3><p>Complete the limited review, arrange another consultation, record referral, escalate urgent findings and close the assessment when appropriate.</p></article>
      </div><small>Production permissions must be enforced on the backend with verified professional identity and complete audit logs.</small></details>
    </section>

    {outcome === "tests" && <section className="lab-choice-workflow" aria-labelledby="lab-choice-title">
      <span id="lab-choice-title" className="sr-only">Laboratory selection</span>
      <LaboratorySelection onProceed={(choice) => setStage(choice === "own" ? "awaiting" : "request")}/>

      <div className="results-progress" aria-live="polite">
        <ol>{stages.map((item, index) => <li key={item.id} className={index === stageIndex ? "is-current" : index < stageIndex ? "is-complete" : ""}><span>{index < stageIndex ? <Check/> : index + 1}</span><b>{item.label}</b></li>)}</ol>
        <div className="results-next-action">
          {stage === "request" && <><Clock3/><div><b>Laboratory decision pending</b><p>The fictional clinician request is ready. Laboratory charges remain separate from the ₹999 assessment.</p></div><button type="button" disabled>Awaiting choice</button></>}
          {stage === "awaiting" && <><FlaskConical/><div><b>Complete the requested tests</b><p>No report is stored here. Continue only to preview the future submission state.</p></div><button type="button" onClick={() => setStage("submitted")}>Preview results submitted</button></>}
          {stage === "submitted" && <><FileCheck2/><div><b>Awaiting the treating doctor&apos;s review</b><p>Administrative staff may check readability, but they do not interpret results.</p></div><button type="button" onClick={() => setStage("review")}>Preview doctor review</button></>}
          {stage === "review" && <><Stethoscope/><div><b>Limited results review in progress</b><p>One clinically appropriate review of tests requested at the initial consultation is represented within the ₹999 service. It is not another full consultation.</p></div><button type="button" onClick={() => setStage("completed")}>Preview assessment completion</button></>}
          {stage === "completed" && <><Check/><div><b>Assessment episode completed</b><p>A fictional ₹999 membership credit may now become eligible. Membership remains optional and medication is not guaranteed.</p></div><Link href="/post-consultation#membership">Review choices <ArrowRight/></Link></>}
        </div>
      </div>
    </section>}

    {outcome === "complete" && <div className="outcome-guidance"><Check/><div><h2>Sufficient information is available.</h2><p>After appropriate documentation, the authorized clinician may complete the assessment. The patient can then review optional continuing care without being automatically enrolled.</p></div></div>}
    {outcome === "referral" && <div className="outcome-guidance"><Hospital/><div><h2>A different care setting is appropriate.</h2><p>The patient receives referral or in-person guidance. A membership is not required and the pathway does not route into an automatic sale.</p></div></div>}
    {outcome === "urgent" && <div className="outcome-guidance is-urgent"><CircleAlert/><div><h2>Use the approved urgent escalation pathway.</h2><p>Potentially urgent findings must not wait in a routine review queue or depend on payment. This prototype does not provide emergency assessment.</p></div></div>}
  </div>;
}
