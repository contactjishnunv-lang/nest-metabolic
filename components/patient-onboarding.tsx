"use client";

import { useState, type FormEvent } from "react";
import { onboardingSchema } from "@/lib/intake";
import styles from "@/components/portal/portal-system.module.css";

export function PatientOnboarding({ destination }: { destination: string }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const parsed = onboardingSchema.safeParse({
      fullName: fields.get("fullName"), city: fields.get("city"),
      age: Number(fields.get("age")), heightCm: Number(fields.get("heightCm")), weightKg: Number(fields.get("weightKg")),
      preferredLanguage: fields.get("preferredLanguage"), phone: fields.get("phone"),
    });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your details."); return; }
    setBusy(true); setError("");
    try {
      const response = await fetch("/api/onboarding", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
      const payload = await response.json() as { patientId?: string; error?: string };
      if (!response.ok || typeof payload.patientId !== "string") throw new Error(payload.error ?? "The profile could not be saved.");
      window.location.assign(destination);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "The profile could not be saved.");
      setBusy(false);
    }
  }

  return <section className="section-shell">
    <div className={styles.authPanel}>
      <h1>Create your patient profile</h1>
      <p>Development preview: use fictional details only. Saving creates an individual test profile in your signed-in account.</p>
      <form className={styles.authForm} onSubmit={submit}>
        <fieldset disabled={busy} className={styles.intakeFields}>
          <label htmlFor="fullName">Full name</label><input id="fullName" name="fullName" autoComplete="name" required minLength={2} maxLength={100}/>
          <label htmlFor="city">City</label><input id="city" name="city" autoComplete="address-level2" required minLength={2} maxLength={100}/>
          <label htmlFor="onboarding-age">Age</label><input id="onboarding-age" name="age" type="number" min={18} max={120} required/>
          <label htmlFor="heightCm">Height (cm)</label><input id="heightCm" name="heightCm" type="number" min={80} max={250} step="0.1" required/>
          <label htmlFor="weightKg">Weight (kg)</label><input id="weightKg" name="weightKg" type="number" min={20} max={400} step="0.1" required/>
          <label htmlFor="preferredLanguage">Preferred language</label><select id="preferredLanguage" name="preferredLanguage" defaultValue="English">{["English","Malayalam","Hindi","Other"].map(language => <option key={language}>{language}</option>)}</select>
          <label htmlFor="phone">Phone (optional)</label><input id="phone" name="phone" type="tel" autoComplete="tel" maxLength={20}/>
        </fieldset>
        {error && <p role="alert" className={styles.authError}>{error}</p>}
        <button type="submit" disabled={busy}>{busy ? "Saving profile…" : "Save profile and continue"}</button>
      </form>
    </div>
  </section>;
}
