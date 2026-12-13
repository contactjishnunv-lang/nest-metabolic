"use client";

import { useState, type FormEvent } from "react";
import { referralServices, type ReferralHandoffChange, type ReferralHandoffs } from "@/lib/portal/referral-handoffs";
import styles from "@/components/portal/portal-system.module.css";

export function ReferralHandoffPanel({ mode }: { mode: "admin" | "patient" | "provider" }) {
  const [data, setData] = useState<ReferralHandoffs>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load(change?: ReferralHandoffChange) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const response = await fetch("/api/referral-handoffs", change ? {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(change),
      } : { cache: "no-store" });
      const result: ReferralHandoffs | { error: string } = await response.json();
      if ("error" in result) throw new Error(result.error);
      if (!response.ok) throw new Error("Referrals are unavailable.");
      setData(result);
      if (change) setMessage(change.action === "assign" ? "Referral assigned." : "Referral acknowledged.");
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Referrals are unavailable.");
    } finally {
      setBusy(false);
    }
  }

  function assign(event: FormEvent<HTMLFormElement>, referral: ReferralHandoffs["referrals"][number]) {
    event.preventDefault();
    const providerId = new FormData(event.currentTarget).get("providerId");
    if (typeof providerId === "string" && providerId) {
      void load({ action: "assign", referralId: referral.id, providerId, previousProviderId: referral.providerId });
    }
  }

  return <section className={styles.primaryPanel} aria-label="Consultation referrals">
    <div className={styles.panelHeading}>
      <div>
        <h2>Consultation referrals</h2>
        {mode === "admin" && <p>Assign each recommendation to a professional in the matching service.</p>}
      </div>
      <button className={styles.primaryAction} type="button" disabled={busy} onClick={() => void load()}>
        {data ? "Refresh referrals" : "Load referrals"}
      </button>
    </div>
    {busy && <p role="status">Updating referrals…</p>}
    {error && <p className={styles.errorMessage} role="alert">{error}</p>}
    {message && <p className={styles.successMessage} role="status">{message}</p>}
    {data && data.referrals.length === 0 && <p>No consultation referrals yet.</p>}
    {data?.referrals.map(referral => {
      const service = referralServices[referral.specialty];
      const professionals = data.professionals.filter(professional => professional.role === service.role && professional.id !== referral.providerId);

      return <article key={referral.id} className={styles.sidePanel}>
        <h3>{service.label}{referral.patientName && ` · ${referral.patientName}`}</h3>
        <p>{new Date(referral.createdAt).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}</p>
        <span className={styles.statusTag}>{referral.status}</span>
        {referral.providerName && <p>Assigned to {referral.providerName}</p>}
        {referral.instructions && <p>{referral.instructions}</p>}
        {mode === "admin" && referral.status !== "Acknowledged" && (
          professionals.length ? <form className={styles.intakeActions} key={referral.providerId} onSubmit={event => assign(event, referral)}>
            <label htmlFor={`professional-${referral.id}`}>Professional</label>
            <select id={`professional-${referral.id}`} name="providerId" defaultValue="" required disabled={busy}>
              <option value="">Choose a professional</option>
              {professionals.map(professional => <option key={professional.id} value={professional.id}>{professional.name}</option>)}
            </select>
            <button disabled={busy}>
              {referral.providerId ? "Reassign referral" : "Assign referral"}
            </button>
          </form> : <p>{referral.providerId ? "No other eligible staff accounts." : "No active professional is available for this service."}</p>
        )}
        {mode === "provider" && referral.status === "Assigned" && <button
          className={styles.primaryAction}
          type="button"
          disabled={busy}
          onClick={() => void load({ action: "acknowledge", referralId: referral.id })}
        >Acknowledge referral</button>}
      </article>;
    })}
  </section>;
}
