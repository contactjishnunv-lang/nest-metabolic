"use client";

import { useState } from "react";
import { Building2, CalendarClock, CircleHelp, FileCheck2, FlaskConical, LockKeyhole, MapPin, ShieldCheck } from "lucide-react";
import { configuredLaboratoryProviders, fictionalInvestigationSnapshot, laboratoryIntegrationModes } from "@/lib/laboratory-services";

export type LaboratoryChoice = "own" | "partner" | "later";

export function LaboratorySelection({ onProceed }: { onProceed: (choice: LaboratoryChoice) => void }) {
  const [choice, setChoice] = useState<LaboratoryChoice>("own");
  const requestState = choice === "later" ? "Awaiting patient decision" : "Clinician requested";

  return <div className="laboratory-selection">
    <div className="laboratory-selection-heading">
      <p className="eyebrow">Patient choice</p>
      <h2>Choose where to complete your tests.</h2>
      <p>Your doctor has recommended specific investigations. Use a qualified laboratory of your choice, explore a verified partner when available, or decide later.</p>
    </div>

    <div className="investigation-summary">
      <FileCheck2/>
      <span><small>Fictional clinician-issued request</small><b>{fictionalInvestigationSnapshot.reference}</b><em>{fictionalInvestigationSnapshot.requestedItems} requested investigations. No universal panel selected.</em></span>
      <button type="button" disabled><LockKeyhole/> Secure access not connected</button>
    </div>

    <fieldset className="laboratory-choice-grid">
      <legend className="sr-only">Choose a laboratory pathway</legend>
      <label className={choice === "own" ? "is-selected" : ""}>
        <input type="radio" name="laboratory-choice" value="own" checked={choice === "own"} onChange={() => setChoice("own")}/>
        <span><Building2/></span><small>Independent pathway</small><b>Use my own laboratory</b><p>Arrange testing with any suitable qualified laboratory. Non-partner reports are not automatically rejected.</p>
      </label>
      <label className={choice === "partner" ? "is-selected" : ""}>
        <input type="radio" name="laboratory-choice" value="partner" checked={choice === "partner"} onChange={() => setChoice("partner")}/>
        <span><FlaskConical/></span><small>Optional when verified</small><b>Book with a partner laboratory</b><p>See contracted providers only after verified identity, pricing, serviceability and terms are connected.</p>
      </label>
      <label className={choice === "later" ? "is-selected" : ""}>
        <input type="radio" name="laboratory-choice" value="later" checked={choice === "later"} onChange={() => setChoice("later")}/>
        <span><CalendarClock/></span><small>No pressure</small><b>Decide later</b><p>Keep the assessment open and return to the laboratory decision without restarting your intake.</p>
      </label>
    </fieldset>

    {choice === "own" && <section className="laboratory-path-detail" aria-live="polite">
      <div><MapPin/><span><b>Arrange testing independently</b><p>Use the clinician request and preparation instructions through an approved secure channel when operational.</p></span></div>
      <div className="laboratory-path-actions"><button className="button primary" type="button" onClick={() => onProceed("own")}>Preview own-laboratory pathway</button><p>Laboratory booking, payment and complaints remain with the laboratory.</p></div>
    </section>}

    {choice === "partner" && <section className="partner-empty-state" aria-live="polite">
      <span><CircleHelp/></span><div><h3>No contracted provider is connected in this demonstration.</h3><p>No Thyrocare or other laboratory partnership, availability, price, discount or booking capability is represented as active.</p></div><button className="button secondary" type="button" disabled>Partner booking unavailable</button>
      {configuredLaboratoryProviders.length === 0 && <small>Use your own qualified laboratory or decide later.</small>}
    </section>}

    {choice === "later" && <section className="laboratory-path-detail" aria-live="polite">
      <div><CalendarClock/><span><b>Return when you are ready</b><p>The assessment episode remains open. This demonstration does not save a decision or send a reminder.</p></span></div>
      <div className="laboratory-path-actions"><button className="button secondary" type="button" onClick={() => onProceed("later")}>Preview decide-later state</button><p>Urgent clinical instructions must still be followed without delay.</p></div>
    </section>}

    <div className="laboratory-status-overview" aria-label="Laboratory coordination status">
      <span><small>Investigation request</small><b>{requestState}</b></span>
      <span><small>Laboratory booking</small><b>Not booked</b></span>
      <span><small>Sample collection</small><b>Not scheduled</b></span>
      <span><small>Laboratory report</small><b>Awaiting report</b></span>
      <span><small>Clinical assessment</small><b>Awaiting investigations</b></span>
    </div>

    <div className="laboratory-mode-disclosure">
      <details><summary><ShieldCheck/> How external laboratory coordination can evolve</summary><div>{laboratoryIntegrationModes.map((mode) => <article key={mode.id}><small>{mode.availability.replace("-", " ")}</small><h3>{mode.name}</h3><p>{mode.summary}</p><span>{mode.responsibility}</span></article>)}</div></details>
    </div>
  </div>;
}
