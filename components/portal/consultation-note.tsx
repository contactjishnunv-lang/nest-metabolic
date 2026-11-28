"use client";

import { useState, type FormEvent } from "react";
import type { ConsultationChange, ConsultationNote as Note } from "@/lib/portal/consultation-notes";
import { ConsultationOrders } from "./consultation-orders";
import styles from "./portal-system.module.css";

export function ConsultationNote({ bookingId, doctor }: { bookingId: string; doctor: boolean }) {
  const [note, setNote] = useState<Note | null>();
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [formVersion, setFormVersion] = useState(0);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const revision = note?.revision;

  async function request(change?: ConsultationChange) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await (change
        ? fetch("/api/consultation-notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(change),
        })
        : fetch(`/api/consultation-notes?booking=${encodeURIComponent(bookingId)}`));
      const data = await response.json() as { note?: Note | null; error?: string };
      if (!response.ok || data.note === undefined) throw new Error(data.error ?? "The consultation note is unavailable.");
      setNote(data.note);
      setDirty(false);
      setFormVersion(value => value + 1);
      if (change) setMessage(change.action === "save" ? "Draft saved." : "Note signed and patient summary published.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The consultation note is unavailable.");
    } finally {
      setBusy(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const date = String(values.get("followUpDate") ?? "");
    const instructions = String(values.get("followUpInstructions") ?? "").trim();
    if ((date || instructions) && (!date || instructions.length < 10)) {
      setMessage("");
      setError("Enter both a follow-up date and at least 10 characters of instructions, or leave both blank.");
      return;
    }
    void request({
      action: "save",
      bookingId,
      revision: note?.revision ?? 0,
      clinicalNote: String(values.get("clinicalNote") ?? ""),
      patientSummary: String(values.get("patientSummary") ?? ""),
      followUp: date ? { date, instructions } : null,
    });
  }

  return <div className={styles.intakeActions}>
    {error && <p role="alert" className={styles.authError}>{error}</p>}
    {message && <p role="status">{message}</p>}
    {note === undefined ? <button type="button" disabled={busy} onClick={() => void request()}>
      {busy ? "Loading…" : doctor ? "Open consultation note" : "View consultation summary"}
    </button> : note?.signedAt ? (
      <dl>
        <div><dt>Signed</dt><dd>{new Date(note.signedAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</dd></div>
        {doctor && <div><dt>Clinical note</dt><dd>{note.clinicalNote}</dd></div>}
        <div><dt>Patient summary</dt><dd>{note.patientSummary}</dd></div>
        {note.followUp && <div><dt>Recommended follow-up date</dt>
          <dd><time dateTime={note.followUp.date}>{note.followUp.date}</time></dd>
          <dd>{note.followUp.instructions}</dd>
          {!doctor && <dd>Use My appointments to reserve a follow-up time.</dd>}
        </div>}
      </dl>
    ) : doctor ? (
      <>
        <form key={formVersion} className={styles.intakeActions} onSubmit={save} onChange={() => setDirty(true)}>
          <fieldset className={styles.intakeFields} disabled={busy}>
            <label>Clinical note <textarea name="clinicalNote" defaultValue={note?.clinicalNote} minLength={10} maxLength={4000} required /></label>
            <label>Patient-facing summary <textarea name="patientSummary" defaultValue={note?.patientSummary} minLength={10} maxLength={2000} required /></label>
            <label>Recommended follow-up date (optional) <input name="followUpDate" type="date" defaultValue={note?.followUp?.date} /></label>
            <label>Follow-up instructions (optional) <textarea name="followUpInstructions" defaultValue={note?.followUp?.instructions} maxLength={1000} /></label>
          </fieldset>
          <button disabled={busy}>Save draft</button>
        </form>
        {revision !== undefined && <>
          <p>Save any edits before signing. Signing locks the note and publishes the summary and any follow-up instructions.</p>
          <button type="button" disabled={busy || dirty}
            onClick={() => void request({ action: "sign", bookingId, revision })}>Sign and publish summary</button>
        </>}
        {error && <button type="button" disabled={busy} onClick={() => void request()}>Discard local edits and reload</button>}
      </>
    ) : (
      <>
        <p>The doctor has not published a summary for this appointment yet.</p>
        <button type="button" disabled={busy} onClick={() => void request()}>Check for a summary</button>
      </>
    )}
    {note?.signedAt && <ConsultationOrders bookingId={bookingId} doctor={doctor}/>}
  </div>;
}
