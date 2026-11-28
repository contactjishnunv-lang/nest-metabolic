"use client";

import { useState, type FormEvent } from "react";
import { medicalDocumentConsent, medicalDocumentConsentVersion, medicalDocumentLimit, type MedicalDocument } from "@/lib/medical-documents";
import styles from "./portal-system.module.css";

export function AssessmentDocuments({ assessmentId, canUpload }: { assessmentId: string; canUpload: boolean }) {
  const [documents, setDocuments] = useState<MedicalDocument[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const endpoint = `/api/medical-documents?assessment=${encodeURIComponent(assessmentId)}`;

  async function request(form?: HTMLFormElement) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const input = form ? new FormData(form) : null;
      const file = input?.get("document");
      if (input) {
        if (!(file instanceof File) || !file.size) throw new Error("Choose a file to upload.");
        if (file.size > medicalDocumentLimit) throw new Error("Choose a file of 4 MB or less.");
        if (input.get("consent") !== "on") throw new Error("Accept the medical document notice before uploading.");
      }
      const response = file instanceof File
        ? await fetch(`${endpoint}&kind=${encodeURIComponent(String(input?.get("kind")))}`, {
          method: "POST",
          headers: {
            "Content-Type": file.type || "application/octet-stream",
            "X-Document-Name": encodeURIComponent(file.name),
            "X-Document-Consent": medicalDocumentConsentVersion,
          },
          body: file,
        })
        : await fetch(endpoint);
      const result = await response.json() as { documents?: MedicalDocument[]; document?: MedicalDocument; error?: string };
      if (!response.ok) throw new Error(result.error ?? "The document request failed.");
      if (result.document) {
        const uploaded = result.document;
        setDocuments(current => [uploaded, ...(current ?? [])]);
        form?.reset();
        setMessage("Document uploaded.");
      } else {
        setDocuments(result.documents ?? []);
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The document request failed.");
    } finally {
      setBusy(false);
    }
  }

  function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void request(event.currentTarget);
  }

  return <div className={styles.intakeActions}>
    {error && <p role="alert" className={styles.authError}>{error}</p>}
    {message && <p role="status">{message}</p>}
    {documents === null ? <button type="button" disabled={busy} onClick={() => void request()}>
      {busy ? "Loading…" : "Manage medical documents"}
    </button> : <>
      {documents.length ? <ul>{documents.map(document => <li key={document.id}>
        <a href={`/api/medical-documents?download=${encodeURIComponent(document.id)}`}>{document.file_name}</a>
        {" · "}{document.kind === "lab-report" ? "Lab report" : "Prescription"}
      </li>)}</ul> : <p>No medical documents attached.</p>}
      {canUpload && <form className={styles.intakeActions} onSubmit={upload}>
        <label>Document type <select name="kind">
          <option value="lab-report">Lab report</option>
          <option value="prescription">Prescription</option>
        </select></label>
        <label>File (PDF, JPEG or PNG, up to 4 MB)
          <input type="file" name="document" accept=".pdf,.jpg,.jpeg,.png" required disabled={busy}/>
        </label>
        <label className={styles.intakeConsent}><input type="checkbox" name="consent" required/> {medicalDocumentConsent}</label>
        <button disabled={busy}>{busy ? "Scanning and uploading…" : "Upload document"}</button>
      </form>}
    </>}
  </div>;
}
