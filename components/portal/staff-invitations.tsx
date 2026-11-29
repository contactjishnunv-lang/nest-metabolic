"use client";

import { useState, type FormEvent } from "react";
import { staffRoles, type StaffInvitation } from "@/lib/staff";
import styles from "./portal-system.module.css";
import { StaffFields } from "./staff-fields";

export function StaffInvitations() {
  const [invitations, setInvitations] = useState<StaffInvitation[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function request(form?: HTMLFormElement, id?: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const change = id ? { action: "cancel", id } : form ? { action: "invite", ...Object.fromEntries(new FormData(form)) } : null;
      const response = await fetch("/api/staff/invitations", change ? {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change),
      } : undefined);
      const result = await response.json() as { invitations?: StaffInvitation[]; error?: string };
      if (!response.ok || !Array.isArray(result.invitations)) {
        throw new Error(result.error ?? "Staff invitations are temporarily unavailable.");
      }
      setInvitations(result.invitations);
      if (form) {
        form.reset();
        setMessage("Invitation sent. Staff access starts after the recipient sets a password.");
      }
      if (id) setMessage("Invitation cancelled.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Staff invitations are temporarily unavailable.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void request(event.currentTarget);
  }

  return <section aria-labelledby="staff-invitations-title">
    <h3 id="staff-invitations-title">Invite staff</h3>
    <p>After checking the professional’s credentials, send an invitation to their work email.</p>
    <form className={styles.intakeActions} onSubmit={submit}>
      <StaffFields />
      <button disabled={busy}>{busy ? "Please wait…" : "Send invitation"}</button>
    </form>
    {message && <p role="status">{message}</p>}
    {error && <p className={styles.authError} role="alert">{error}</p>}
    <button type="button" className="button secondary" disabled={busy} onClick={() => void request()}>
      {invitations ? "Refresh invitations" : "View pending invitations"}
    </button>
    {invitations?.length === 0 && <p>No pending invitations.</p>}
    {invitations?.map(invitation => <article className={styles.intakeRecord} key={invitation.id}>
      <h4>{invitation.name}</h4>
      <p>{invitation.email} · {staffRoles[invitation.role]} · {invitation.deliveryRecorded ? "Awaiting acceptance" : "Delivery not recorded"}</p>
      <p>Setup deadline <time dateTime={invitation.expiresAt}>{new Date(invitation.expiresAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</time></p>
      <button type="button" className="button secondary" disabled={busy} onClick={() => void request(undefined, invitation.id)}>Cancel invitation</button>
    </article>)}
  </section>;
}
