import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Building2, Check, FileCheck2, FlaskConical, LockKeyhole, ShieldCheck, Stethoscope } from "lucide-react";
import { DiagnosticsLaboratoryPreview } from "@/components/diagnostics-laboratory-preview";
import { laboratoryExceptionGroups, laboratoryIntegrationModes } from "@/lib/laboratory-services";

export const metadata: Metadata = {
  title: "Diagnostics",
  description: "Clinician-directed investigations with patient laboratory choice and protected results review.",
};

export default function DiagnosticsPage() {
  const externalMode = laboratoryIntegrationModes[0]!;
  const futureModes = laboratoryIntegrationModes.slice(1);
  return <>
    <section className="section-shell diagnostics-hero">
      <div><p className="eyebrow">Diagnostics</p><h1>Useful context, without unnecessary testing.</h1><p className="lede">Bring existing reports or begin without them. Your doctor decides whether an investigation is clinically appropriate, and you choose where to complete it.</p><div className="button-row"><Link className="button primary" href="/initial-consultation">View Initial Assessment <ArrowRight/></Link><Link className="button secondary" href="#laboratory-choice">Explore Laboratory Choice</Link></div></div>
      <figure><Image src="/nest-diagnostics-editorial.png" alt="A patient attending a calm diagnostic appointment" fill priority sizes="(max-width: 800px) 100vw, 46vw"/></figure>
    </section>

    <section className="section diagnostics-starting-points"><div className="section-shell diagnostics-starting-grid">
      <article><FileCheck2/><p className="eyebrow">Reports available</p><h2>Use what you already have.</h2><p>Reports from any suitable qualified laboratory may be considered. Age or non-partner origin does not automatically make a report unsuitable.</p></article>
      <article><Stethoscope/><p className="eyebrow">No reports available</p><h2>Start with the consultation.</h2><p>Missing reports do not block the ₹499 Initial Metabolic Assessment. Your doctor may decide that no tests, selected tests or another care setting is appropriate.</p></article>
    </div></section>

    <section className="section-shell diagnostics-modes" aria-labelledby="diagnostics-modes-title">
      <header><p className="eyebrow">Integration architecture</p><h2 id="diagnostics-modes-title">Independent first. Connected only when verified.</h2><p>Laboratory booking, collection, payment and reporting remain the responsibility of the selected laboratory.</p></header>
      <div className="diagnostics-mode-layout">
        <article className="diagnostics-mode-featured"><span><Building2/></span><small>{externalMode.availability}</small><h3>{externalMode.name}</h3><p>{externalMode.summary}</p><div><Check/>Available as the launch model once secure request and report channels are approved.</div><em>{externalMode.responsibility}</em></article>
        <div>{futureModes.map((mode) => <article key={mode.id}><span>{mode.id === "partner-assisted" ? <FlaskConical/> : <ShieldCheck/>}</span><small>{mode.availability.replace("-", " ")}</small><h3>{mode.name}</h3><p>{mode.summary}</p><em>{mode.responsibility}</em></article>)}</div>
      </div>
    </section>

    <section className="section diagnostics-choice-section" id="laboratory-choice"><div className="section-shell"><DiagnosticsLaboratoryPreview/></div></section>

    <section className="section-shell diagnostics-exceptions" aria-labelledby="diagnostics-exceptions-title">
      <header><p className="eyebrow">When plans change</p><h2 id="diagnostics-exceptions-title">Every exception needs a clear owner.</h2><p>Operational issues must stay separate from medical conclusions. These are proposed responsibility patterns, not live support promises.</p></header>
      <div>{laboratoryExceptionGroups.map((group) => <details key={group.title}><summary>{group.title}<span>View responsibilities</span></summary><div>{group.items.map((item) => <article key={item.issue}><h3>{item.issue}</h3><p>{item.response}</p><small>Proposed owner: {item.owner}</small></article>)}</div></details>)}</div>
    </section>

    <section className="section diagnostics-security"><div className="section-shell diagnostics-security-inner"><LockKeyhole/><div><p className="eyebrow">Protected health information</p><h2>Real reports require approved infrastructure.</h2><p>Production use requires authentication, consent, role authorization, encrypted transfer and storage, access logs, retention rules, consent withdrawal and incident procedures.</p></div><Link className="button secondary" href="/assessment?service=initial-consultation">Start Preliminary Information <ArrowRight/></Link></div></section>
  </>;
}
