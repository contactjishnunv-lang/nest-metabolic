"use client";

import Link from "next/link";
import { Building2, CalendarDays, Check, CircleHelp, ExternalLink, FileCheck2, FileClock, FileText, FlaskConical, LockKeyhole } from "lucide-react";
import { configuredLaboratoryProviders } from "@/lib/laboratory-services";

export type ReportChoice = "have" | "none" | "later" | "help" | "";
export type LaboratoryPathwayChoice = "own" | "partner" | "later" | "";

export type LabReportPreparation = {
  choice: ReportChoice;
  laboratoryPathway: LaboratoryPathwayChoice;
  laboratoryName: string;
  approximateDate: string;
  demoDocuments: string[];
};

const choices = [
  { id: "have", title: "I already have laboratory reports", copy: "Add report details and preview the future submission experience.", icon: FileCheck2 },
  { id: "none", title: "I don't have laboratory reports", copy: "That is okay. Your doctor can advise whether investigations are needed.", icon: FileText },
  { id: "later", title: "I have reports but will provide them later", copy: "Continue now and use an approved secure route before your appointment.", icon: FileClock },
  { id: "help", title: "I need help accessing my reports", copy: "Continue to consultation and ask for appropriate assistance.", icon: CircleHelp },
] as const;

const laboratoryPathways = [
  { id: "own", title: "Use a qualified laboratory I choose", copy: "Arrange testing independently if a clinician later requests it.", icon: FlaskConical },
  { id: "partner", title: "Explore a verified partner laboratory", copy: "Show me an approved partner route if one is available after clinical review.", icon: Building2 },
  { id: "later", title: "Decide after speaking with my clinician", copy: "Keep this choice open until I know whether testing is needed.", icon: CalendarDays },
] as const;

export function LabReportStep({ value, onChange }: { value: LabReportPreparation; onChange: (next: LabReportPreparation) => void }) {
  const update = (patch: Partial<LabReportPreparation>) => onChange({ ...value, ...patch });
  const addDemoDocument = () => {
    if (value.demoDocuments.length) return;
    update({ demoDocuments: ["Example report 01.pdf", "Example report 02.jpg"] });
  };

  return <div className="lab-preparation-step">
    <h1>Prepare for your medical consultation.</h1>
    <p className="lede">Already have laboratory reports? You can share them securely for your doctor&apos;s review. Additional tests are recommended only when clinically appropriate.</p>
    <fieldset className="report-choice-grid">
      <legend className="sr-only">Choose your laboratory report status</legend>
      {choices.map(({ id, title, copy, icon: Icon }) => <label className={`report-choice${value.choice === id ? " is-selected" : ""}`} key={id}>
        <input type="radio" name="report-choice" value={id} checked={value.choice === id} onChange={() => update({ choice: id })}/>
        <span className="report-choice-icon"><Icon size={20}/></span>
        <span><b>{title}</b><small>{copy}</small></span>
        <i className="report-choice-radio" aria-hidden="true"><Check size={14}/></i>
      </label>)}
    </fieldset>

    {value.choice === "have" && <section className="report-detail-panel" aria-labelledby="existing-report-title">
      <div className="report-detail-heading"><div><p className="eyebrow">Existing records</p><h2 id="existing-report-title">Your existing lab reports</h2></div><span><LockKeyhole size={17}/> Demonstration only</span></div>
      <p>Recent or previous test results may help your doctor understand your health. Reports from any qualified laboratory can be considered. A doctor decides whether they remain clinically useful.</p>
      <div className="field-grid report-detail-fields">
        <div className="field"><label htmlFor="laboratory-name">Laboratory name, if known</label><input id="laboratory-name" value={value.laboratoryName} onChange={(event) => update({ laboratoryName: event.target.value })} placeholder="For example, your local diagnostic laboratory"/></div>
        <div className="field"><label htmlFor="report-date">Approximate report date</label><input id="report-date" type="month" value={value.approximateDate} onChange={(event) => update({ approximateDate: event.target.value })}/></div>
      </div>
      <div className="demo-report-upload" aria-label="Non-operational report upload demonstration">
        <div><FileText size={26}/><span><b>Preview the future secure upload</b><small>PDF, JPG, JPEG or PNG. Multiple documents would be supported after security approval.</small></span></div>
        <button className="button secondary" type="button" onClick={addDemoDocument} disabled={value.demoDocuments.length > 0}>{value.demoDocuments.length ? "Example added" : "Add fictional examples"}</button>
      </div>
      {value.demoDocuments.length > 0 && <div className="demo-document-list">{value.demoDocuments.map((document) => <span key={document}><FileCheck2 size={16}/>{document}<small>Fictional file</small></span>)}</div>}
      <div className="report-privacy-note"><LockKeyhole size={18}/><p><b>No real medical files are accepted here.</b> Production upload requires authentication, consent, protected storage, role-based access, retention rules and audit logging. Nothing on this page is uploaded or stored.</p></div>
    </section>}

    {value.choice === "none" && <div className="report-path-note"><FileText/><div><h2>That&apos;s okay.</h2><p>Your doctor can advise whether any investigations are needed. Missing reports do not prevent you from continuing to the initial assessment.</p></div></div>}
    {value.choice === "later" && <div className="report-path-note"><CalendarDays/><div><h2>You can provide them later.</h2><p>Continue now. A production service would offer an approved secure submission route before the appointment without asking you to restart.</p></div></div>}
    {value.choice === "help" && <div className="report-path-note"><CircleHelp/><div><h2>Help can be arranged.</h2><p>Continue to the consultation. Administrative support may help with access or readability, while only the doctor interprets clinical relevance.</p></div></div>}

    <section className="assessment-lab-pathway" aria-labelledby="laboratory-pathway-title">
      <div className="assessment-lab-pathway-heading">
        <p className="assessment-kicker">If testing is later requested</p>
        <h2 id="laboratory-pathway-title">How would you prefer to arrange it?</h2>
        <p>This records a preference only. It does not recommend a test, create a booking or share your information with a laboratory.</p>
      </div>
      <fieldset className="assessment-lab-pathway-options">
        <legend className="sr-only">Choose a future laboratory pathway</legend>
        {laboratoryPathways.map(({ id, title, copy, icon: Icon }) => <label className={`assessment-lab-pathway-option${value.laboratoryPathway === id ? " is-selected" : ""}`} key={id}>
          <input type="radio" name="laboratory-pathway" value={id} checked={value.laboratoryPathway === id} onChange={() => update({ laboratoryPathway: id })}/>
          <span className="assessment-lab-pathway-icon"><Icon size={19}/></span>
          <span><b>{title}</b><small>{copy}</small></span>
          <i aria-hidden="true"><Check size={14}/></i>
        </label>)}
      </fieldset>
      {value.laboratoryPathway === "partner" && <div className="assessment-lab-partner-status" role="status">
        <Building2 size={20}/>
        <div>
          <b>{configuredLaboratoryProviders.length > 0 ? "Verified partner pathway available" : "Partner connection is not yet available in this demonstration"}</b>
          <p>{configuredLaboratoryProviders.length > 0 ? "Available providers would appear only after a clinician issues an appropriate investigation request." : "You can still continue. If testing is clinically requested, use a qualified laboratory you choose or review how a future verified partner pathway would work."}</p>
          <Link href="/diagnostics#laboratory-choice">Review laboratory pathways <ExternalLink size={14}/></Link>
        </div>
      </div>}
    </section>
  </div>;
}
