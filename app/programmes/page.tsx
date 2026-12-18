import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarClock, CircleCheck, ShieldCheck } from "lucide-react";
import { ProgrammeCard } from "@/components/programme-card";
import { programmes } from "@/lib/programmes";
import { CARE_PLAN_SUPPORT } from "@/lib/care-plans";

export const metadata: Metadata = {
  title: "Other Programmes",
  description: "Explore the clinician-led endocrine and metabolic care programmes ObeNext is planning for the future.",
};

export default function ProgrammesPage() {
  return (
    <main className="programmes-page" id="main">
      <section className="programmes-hero" aria-labelledby="programmes-title">
        <div className="section-shell programmes-hero-grid">
          <div className="programmes-hero-copy reveal">
            <p className="eyebrow">Other Programmes</p>
            <p className="programmes-kicker">Coming Soon</p>
            <h1 id="programmes-title">More ways to care for your metabolic health.</h1>
            <p className="lede">Seven clinician-led programme areas are planned. They are not yet available to book.</p>
            <div className="button-row">
              <a className="button primary" href="#planned-programmes">Explore planned care <ArrowRight size={17} aria-hidden="true" /></a>
              <Link className="button secondary" href="/pricing">View current care</Link>
            </div>
          </div>
          <figure className="programmes-hero-visual reveal delay-1">
            <Image
              src="/programmes-hero.png"
              alt="A clinician listening to a patient during a calm care consultation"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 48vw"
            />
            <figcaption>
              <CalendarClock aria-hidden="true" />
              <span><b>Care in development</b><small>Built carefully, with clinical scope defined first.</small></span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="programmes-availability" aria-labelledby="availability-title">
        <div className="section-shell programmes-availability-grid">
          <div>
            <p className="eyebrow">Clear from the start</p>
            <h2 id="availability-title">Planned, not bookable.</h2>
          </div>
          <div className="programmes-availability-copy">
            <p>These programme outlines show areas ObeNext is exploring. They are informational only and do not represent active services, confirmed launch dates or treatment availability.</p>
            <ul aria-label="Programme availability information">
              <li><CircleCheck aria-hidden="true" /> No booking or payment is available.</li>
              <li><ShieldCheck aria-hidden="true" /> Clinical suitability would always require individual assessment.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="programmes-catalogue section" id="planned-programmes" aria-labelledby="planned-programmes-title">
        <div className="section-shell">
          <header className="programmes-section-heading">
            <div>
              <p className="eyebrow">Future programme areas</p>
              <h2 id="planned-programmes-title">Care designed around connected health.</h2>
            </div>
            <p className="lede">Open any programme to see the areas of care currently being considered.</p>
          </header>
          <div className="programmes-grid">
            {programmes.map((programme, index) => <ProgrammeCard programme={programme} index={index} key={programme.id} />)}
          </div>
        </div>
      </section>

      <section className="programmes-boundaries section" aria-labelledby="programme-boundaries-title">
        <div className="section-shell programmes-boundaries-grid">
          <div>
            <p className="eyebrow">Clinically responsible growth</p>
            <h2 id="programme-boundaries-title">The right pathway comes before convenience.</h2>
          </div>
          <div>
            <p>Some concerns, including pregnancy-related and complex endocrine conditions, may require in-person examination, urgent care or coordinated specialist services. A future online pathway would not replace these when clinically necessary.</p>
            <Link className="text-link" href="/how-it-works">See how current care works <ArrowRight size={17} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="programmes-current-care" aria-labelledby="current-care-title">
        <div className="section-shell programmes-current-care-inner">
          <div>
            <p className="eyebrow">Care available now</p>
            <h2 id="current-care-title">Start with ObeNext’s current metabolic-care pathway.</h2>
            <p>Explore the Initial Metabolic Assessment, ObeNext Start and ObeNext Progress with {CARE_PLAN_SUPPORT}, and current GLP-1 care information.</p>
          </div>
          <div className="programmes-current-actions">
            <Link className="button primary" href="/pricing">Explore current care <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link className="programmes-current-link" href="/glp1-care">Understand GLP-1 care</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
