"use client";

import Link from "next/link";
import { useState } from "react";
import type { AssessmentUpdate, IntakeRecord } from "@/lib/intake";
import type { DemoUser, PortalRole } from "@/lib/portal/types";
import styles from "@/components/portal/portal-system.module.css";
import { AssessmentDocuments } from "@/components/portal/assessment-documents";

export function AssessmentInbox({ records, role, doctors, canApproveIntake, onUpdated }: {
  records: IntakeRecord[]; role: PortalRole; doctors: DemoUser[]; canApproveIntake: boolean;
  onUpdated: (records: IntakeRecord[], revision: number) => void;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [summaries, setSummaries] = useState<Record<string, string>>({});
  if (!["patient","admin","doctor"].includes(role)) return null;

  async function update(change: AssessmentUpdate) {
    setBusy(change.assessmentId); setError(""); setMessage("");
    try {
      const response = await fetch("/api/assessments", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change) });
      const payload = await response.json() as { assessments?: IntakeRecord[]; revision?: number; error?: string };
      if (!response.ok || !Array.isArray(payload.assessments) || typeof payload.revision !== "number") throw new Error(payload.error ?? "The assessment could not be updated.");
      onUpdated(payload.assessments, payload.revision);
      setMessage(change.action === "approve-intake" ? "Intake approved. The assessment is ready for booking or assignment." : "Assessment updated and saved.");
    } catch (failure) { setError(failure instanceof Error ? failure.message : "The update failed."); }
    finally { setBusy(null); }
  }

  return <section className={styles.intakePanel} aria-labelledby="intake-queue-title">
    <div className={styles.panelHeading}><div><h2 id="intake-queue-title">{role === "patient" ? "My assessments" : "Assessment intake queue"}</h2><p>Development preview. Saved submissions are separate from appointments and payments.</p></div>{role === "patient" && <Link href="/assessment" className="button secondary">New assessment</Link>}</div>
    {error && <p role="alert" className={styles.authError}>{error}</p>}
    {message && <p role="status">{message}</p>}
    {!records.length && <p>No assessment submissions are available in this workspace.</p>}
    {role === "admin" && !doctors.length && <p>No registered doctor accounts are available for assignment. Add an approved doctor account first.</p>}
    {records.map(record => <article className={styles.intakeRecord} key={record.id}>
      <div><h3>{record.patientName}</h3><p>{new Date(record.submittedAt).toLocaleString("en-IN")} · {record.status}</p><small>Reference: {record.id}</small></div>
      {record.intakeApproval === "pending" && <p><strong>Awaiting Admin approval</strong></p>}
      {record.intakeApproval === "approved" && <p><strong>Intake approved</strong></p>}
      {role === "admin" && record.intakeApproval === "pending" && record.intakeDetails && <div className={styles.intakeActions}>
        <dl>
          <div><dt>City</dt><dd>{record.intakeDetails.city}</dd></div>
          <div><dt>Preferred language</dt><dd>{record.intakeDetails.preferredLanguage}</dd></div>
          <div><dt>Patient consent</dt><dd>{record.intakeDetails.consentRecorded ? "Recorded" : "Missing"}</dd></div>
        </dl>
        {canApproveIntake && <button type="button" disabled={!!busy || !record.intakeDetails.consentRecorded}
          onClick={() => void update({ action: "approve-intake", assessmentId: record.id })}>
          {busy === record.id ? "Approving…" : "Approve intake"}
        </button>}
      </div>}
      {record.patientSummary && <p><b>Reviewer summary: </b>{record.patientSummary}</p>}
      {record.answers && <details><summary>Review submitted answers</summary><dl>{Object.entries(record.answers).map(([key,value]) => <div key={key}><dt>{key}</dt><dd>{value}</dd></div>)}</dl><p>At intake: {record.reports?.choice === "have" ? "Existing reports reported" : "No reports reported"}</p><p>Consent version: {record.consentVersion}</p></details>}
      {(role === "patient" || role === "doctor") && <AssessmentDocuments assessmentId={record.id} canUpload={role === "patient"}/>}
      {role === "admin" && record.status !== "reviewed" && record.intakeApproval !== "pending" && <div className={styles.intakeActions}>
        <label htmlFor={`doctor-${record.id}`}>Assign reviewer</label>
        <select id={`doctor-${record.id}`} value={selected[record.id] ?? record.assignedDoctorId ?? ""} disabled={!!busy} onChange={event=>setSelected(current=>({...current,[record.id]:event.target.value}))}>
          <option value="">Choose a doctor</option>{doctors.map(doctor=><option value={doctor.id} key={doctor.id}>{doctor.name}</option>)}
        </select>
        <button disabled={!!busy || !(selected[record.id] ?? record.assignedDoctorId)} onClick={()=>update({action:"assign",assessmentId:record.id,doctorId:selected[record.id] ?? record.assignedDoctorId ?? ""})}>{busy===record.id ? "Saving…" : "Assign assessment"}</button>
      </div>}
      {role === "doctor" && record.status !== "reviewed" && <div className={styles.intakeActions}>
        <label htmlFor={`summary-${record.id}`}>Patient-facing review summary</label>
        <textarea id={`summary-${record.id}`} minLength={10} maxLength={2000} disabled={!!busy} value={summaries[record.id] ?? ""} onChange={event=>setSummaries(current=>({...current,[record.id]:event.target.value}))}/>
        <button disabled={!!busy || (summaries[record.id]?.trim().length ?? 0)<10} onClick={()=>update({action:"review",assessmentId:record.id,patientSummary:summaries[record.id]})}>{busy===record.id ? "Saving…" : "Save review summary"}</button>
      </div>}
    </article>)}
  </section>;
}
