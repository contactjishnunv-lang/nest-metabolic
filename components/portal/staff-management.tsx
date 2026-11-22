"use client";

import { useState, type FormEvent } from "react";
import { staffRoles, type StaffRecord } from "@/lib/staff";
import type { PortalSnapshot } from "@/lib/portal/types";
import styles from "@/components/portal/portal-system.module.css";

export function StaffManagement({ onUpdated }: { onUpdated: (snapshot: PortalSnapshot) => void }) {
  const [staff, setStaff] = useState<StaffRecord[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function request(form?: HTMLFormElement, staffId?: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const fields = form ? Object.fromEntries(new FormData(form)) : null;
      const change = fields && (staffId
        ? { action: "revoke", staffId, reason: fields.reason }
        : { action: "approve", ...fields });
      const response = await fetch("/api/staff", change ? {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change),
      } : undefined);
      const result = await response.json() as { staff?: StaffRecord[]; snapshot?: PortalSnapshot; error?: string };
      if (!response.ok || !Array.isArray(result.staff)) {
        throw new Error(result.error ?? "Staff management is temporarily unavailable.");
      }
      setStaff(result.staff);
      if (result.snapshot) {
        onUpdated(result.snapshot);
        form?.reset();
        setMessage(staffId ? "Staff access revoked." : "Staff access approved.");
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Staff management is temporarily unavailable.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>, staffId?: string) {
    event.preventDefault();
    void request(event.currentTarget, staffId);
  }

  return <section className={styles.intakePanel} aria-labelledby="staff-management-title">
    <h2 id="staff-management-title">Staff access</h2>
    {error && <p className={styles.authError} role="alert">{error}</p>}
    {message && <p role="status">{message}</p>}
    {staff === null ? <button type="button" className="button secondary" disabled={busy} onClick={() => void request()}>
      {busy ? "Loading staff…" : "Manage staff"}
    </button> : <>
      <p>Approve a confirmed account after checking the professional’s credentials. Ask staff to confirm their email and stop at the patient profile form until you approve access.</p>
      <form className={styles.intakeActions} onSubmit={event => submit(event)}>
        <label>Staff email <input name="email" type="email" maxLength={254} required /></label>
        <label>Staff name <input name="name" minLength={2} maxLength={120} required /></label>
        <label>Professional role <select name="role" required>
          <option value="">Choose a role</option>
          {Object.entries(staffRoles).map(([role, label]) => <option key={role} value={role}>{label}</option>)}
        </select></label>
        <label>Credential check and approval reason <textarea name="reason" minLength={10} maxLength={500} required /></label>
        <button disabled={busy}>Approve staff access</button>
      </form>
      <h3>Staff roster</h3>
      {!staff.length && <p>No staff accounts have been approved.</p>}
      {staff.map(person => <article className={styles.intakeRecord} key={person.id}>
        <h4>{person.name}</h4>
        <p>{person.email} · {staffRoles[person.role]} · {person.active ? "Active" : "Revoked"}</p>
        {person.active && <details>
          <summary>Revoke access for {person.name}</summary>
          <form className={styles.intakeActions} onSubmit={event => submit(event, person.id)}>
            <label>Reason for revocation <textarea name="reason" minLength={10} maxLength={500} required /></label>
            <button disabled={busy}>Revoke staff access</button>
          </form>
        </details>}
      </article>)}
    </>}
  </section>;
}
