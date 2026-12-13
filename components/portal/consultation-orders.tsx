"use client";

import { useRef, useState, type FormEvent } from "react";
import { referralSpecialties, type ConsultationOrders as Orders, type ConsultationOrderChange } from "@/lib/portal/consultation-orders";
import { referralServices } from "@/lib/portal/referral-handoffs";
import type { MedicalDocument } from "@/lib/medical-documents";
import styles from "./portal-system.module.css";

const statuses = { ordered: "Awaiting report", cancelled: "Cancelled", "result-ready": "Awaiting review", reviewed: "Reviewed" };

export function ConsultationOrders({ bookingId, doctor }: { bookingId: string; doctor: boolean }) {
  const [records, setRecords] = useState<Orders | null>(null);
  const [reports, setReports] = useState<MedicalDocument[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const retries = useRef(new Map<string, string>());

  async function request(change?: ConsultationOrderChange, success?: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await (change
        ? fetch("/api/consultation-orders", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(change),
        })
        : fetch(`/api/consultation-orders?booking=${encodeURIComponent(bookingId)}`));
      const data = await response.json() as Orders | { error: string };
      if (!response.ok || "error" in data) {
        throw new Error("error" in data ? data.error : "Lab orders and referrals are unavailable.");
      }
      setRecords(data);
      if (success) setMessage(success);
      return true;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Lab orders and referrals are unavailable.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function loadReports(assessmentId: string) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/medical-documents?assessment=${encodeURIComponent(assessmentId)}`);
      const data = await response.json() as { documents?: MedicalDocument[]; error?: string };
      if (!response.ok || !data.documents) throw new Error(data.error ?? "The available reports could not be loaded.");
      setReports(data.documents.filter(document => document.kind === "lab-report"));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The available reports could not be loaded.");
    } finally {
      setBusy(false);
    }
  }

  async function create(event: FormEvent<HTMLFormElement>, action: "issue" | "refer") {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const instructions = String(values.get("instructions") ?? "").trim();
    const testName = String(values.get("testName") ?? "").trim();
    const specialty = referralSpecialties.find(value => value === values.get("specialty"));
    const shareWithProvider = values.has("shareWithProvider");
    const details = action === "issue" ? { action, testName } : specialty ? { action, specialty, shareWithProvider } : null;
    if (!details) return;
    const key = JSON.stringify([action, instructions, testName, specialty, shareWithProvider]);
    const requestId = retries.current.get(key) ?? crypto.randomUUID();
    retries.current.set(key, requestId);
    if (await request({ ...details, bookingId, requestId, instructions }, action === "issue" ? "Lab order issued." : "Referral saved to the patient portal.")) {
      retries.current.delete(key);
      form.reset();
    }
  }

  return <section className={styles.intakeRecord}>
    <h4>Lab orders and referrals</h4>
    {error && <p role="alert" className={styles.authError}>{error}</p>}
    {message && <p role="status">{message}</p>}
    <button className="button secondary" type="button" disabled={busy} onClick={() => void request()}>
      {records ? "Refresh lab orders and referrals" : "Open lab orders and referrals"}
    </button>
    {records && <>
      {doctor && <form className={styles.intakeActions} onSubmit={event => void create(event, "issue")}>
        <label>Lab test name <input name="testName" minLength={2} maxLength={160} required /></label>
        <label>Lab instructions for the patient <textarea name="instructions" minLength={5} maxLength={1500} required /></label>
        <button disabled={busy}>Issue lab order</button>
      </form>}
      {!records.orders.length && <p>No lab orders for this consultation.</p>}
      {!doctor && records.orders.some(order => order.status === "ordered") && <div className={styles.intakeActions}>
        <p>Upload the report under My assessments on the assessment for this visit, then load your available reports.</p>
        <button type="button" disabled={busy} onClick={() => void loadReports(records.assessmentId)}>
          {reports ? "Refresh available reports" : "Load available reports"}
        </button>
        {reports?.length === 0 && <p>No lab reports have been uploaded for this assessment.</p>}
      </div>}
      {records.orders.map(order => <article className={styles.intakeRecord} key={order.id}>
        <h5>{order.testName}</h5>
        <p>{statuses[order.status]}</p>
        <dl><div><dt>Lab instructions</dt><dd>{order.instructions}</dd></div>
          {order.summary && <div><dt>Doctor’s result summary</dt><dd>{order.summary}</dd></div>}
        </dl>
        {order.followUpRequired && <p><strong>Follow-up requested.</strong> Use the doctor’s summary for next steps.</p>}
        {order.documentId && <a className="button secondary" href={`/api/medical-documents?download=${encodeURIComponent(order.documentId)}`}>Download submitted report</a>}
        {!doctor && order.status === "ordered" && !!reports?.length && <form className={styles.intakeActions} onSubmit={event => {
          event.preventDefault();
          const documentId = new FormData(event.currentTarget).get("documentId");
          if (typeof documentId === "string" && documentId) {
            void request({ action: "attach", bookingId, orderId: order.id, documentId }, "Report submitted for review.");
          }
        }}>
          <label>Report for {order.testName} <select name="documentId" required defaultValue="">
            <option value="">Choose your report</option>
            {reports.map(report => <option value={report.id} key={report.id}>{report.file_name}</option>)}
          </select></label>
          <button disabled={busy}>Submit lab report</button>
        </form>}
        {doctor && order.status === "ordered" && <button className="button secondary" type="button" disabled={busy}
          onClick={() => void request({ action: "cancel", bookingId, orderId: order.id }, "Lab order cancelled.")}>Cancel lab order</button>}
        {doctor && order.status === "result-ready" && <form className={styles.intakeActions} onSubmit={event => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          void request({
            action: "review", bookingId, orderId: order.id, summary: String(values.get("summary") ?? ""),
            followUpRequired: values.get("followUpRequired") === "on",
          }, "Result reviewed and summary published.");
        }}>
          <label>Patient-facing result summary <textarea name="summary" minLength={10} maxLength={2000} required /></label>
          <label className={styles.intakeConsent}><input name="followUpRequired" type="checkbox" /> Request follow-up</label>
          <button disabled={busy}>Publish result review</button>
        </form>}
      </article>)}
      <h5>Referral recommendations</h5>
      {doctor && <form className={styles.intakeActions} onSubmit={event => void create(event, "refer")}>
        <label>Referral service <select name="specialty" required defaultValue="">
          <option value="">Choose a service</option>
          {referralSpecialties.map(value => <option key={value} value={value}>{referralServices[value].label}</option>)}
        </select></label>
        <label>Referral instructions <textarea name="instructions" minLength={5} maxLength={1500} required /></label>
        <label><input type="checkbox" name="shareWithProvider" /> Send to Admin for assignment and share these instructions with the assigned professional</label>
        <button disabled={busy}>Save referral recommendation</button>
      </form>}
      {!records.referrals.length && <p>No referrals for this consultation.</p>}
      {!!records.referrals.length && <dl>{records.referrals.map(referral => <div key={referral.id}>
        <dt>{referralServices[referral.specialty].label}</dt><dd>{referral.instructions}</dd>
      </div>)}</dl>}
    </>}
  </section>;
}
