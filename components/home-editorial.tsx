import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Beaker,
  ClipboardCheck,
  HeartHandshake,
  Info,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

const carePath = [
  {
    step: "01",
    title: "Assessment",
    copy: "Tell us about your health, goals and current treatment history.",
    image: "/nest-assessment-editorial.png",
    alt: "A woman completing a private health assessment at home",
    icon: ClipboardCheck,
  },
  {
    step: "02",
    title: "Clinician Review",
    copy: "A qualified clinician reviews your information and discusses appropriate options.",
    image: "/nest-clinician-editorial.png",
    alt: "A clinician reviewing information during a private video consultation",
    icon: Stethoscope,
  },
  {
    step: "03",
    title: "Diagnostics",
    copy: "Relevant tests may be recommended based on clinical need.",
    image: "/nest-diagnostics-editorial.png",
    alt: "A calm routine diagnostic appointment",
    icon: Beaker,
  },
  {
    step: "04",
    title: "Ongoing Support",
    copy: "Track treatment, symptoms, progress and care guidance over time.",
    image: "/nest-consultation.png",
    alt: "A patient reviewing her care progress from home",
    icon: HeartHandshake,
  },
] as const;

export function CarePathSection() {
  return (
    <section className="section care-path-section" aria-labelledby="care-path-title">
      <div className="section-shell">
        <div className="care-path-heading">
          <div>
            <p className="eyebrow">Your care journey</p>
            <h2 id="care-path-title">How your ObeNext care begins</h2>
          </div>
          <p className="lede">A considered path from understanding your health to staying supported over time.</p>
        </div>
        <div className="care-path-grid">
          {carePath.map(({ step, title, copy, image, alt, icon: Icon }, index) => (
            <article className={`care-path-card care-path-card-${index + 1}`} key={title}>
              <div className="care-path-image">
                <Image src={image} alt={alt} fill sizes="(max-width: 720px) 100vw, (max-width: 1080px) 50vw, 28vw" />
              </div>
              <div className="care-path-copy">
                <div className="care-path-meta"><span>{step}</span><Icon size={19} strokeWidth={1.6} /></div>
                <h3>{title}</h3>
                <p>{copy}</p>
              </div>
            </article>
          ))}
        </div>
        <aside className="patient-pathways-disclosure" aria-label="Clinical service information">
          <Info size={25} aria-hidden="true" />
          <p>The ₹99 GLP-1 pharmacist review provides medication-related information and preparation for a medical consultation. It does not determine treatment eligibility, provide a prescription or guarantee access to medication. Doctor consultations and prescription assistance are independent pathways.</p>
          <small>Public GLP-1-focused marketing copy requires Indian healthcare regulatory review before production publication.</small>
        </aside>
      </div>
    </section>
  );
}

export function ClinicianTrustSection() {
  return (
    <section className="section clinician-trust" aria-labelledby="clinician-trust-title">
      <div className="section-shell clinician-trust-grid">
        <div className="clinician-trust-visual">
          <Image
            src="/nest-medical-team-consultation-v1.png"
            alt="A doctor discussing care with a patient during an attentive consultation"
            fill
            sizes="(max-width: 800px) 100vw, 48vw"
          />
          <div className="clinician-trust-note"><ShieldCheck size={18} /><span><b>Credentials matter</b><small>Profiles are published after verification.</small></span></div>
        </div>
        <div className="clinician-trust-copy">
          <p className="eyebrow">Medical team</p>
          <h2 id="clinician-trust-title">Care guided by qualified medical professionals.</h2>
          <p className="lede">Clinician profiles, credentials and availability will be shown once verified and published. Until then, ObeNext will not invent identities or imply affiliations.</p>
          <div className="clinician-principles">
            <div><BadgeCheck size={20} /><span><b>Clinician-led decisions</b><small>Treatment is considered only after individual assessment.</small></span></div>
            <div><ShieldCheck size={20} /><span><b>Transparent profiles</b><small>Qualifications and registration details will be shown when verified.</small></span></div>
          </div>
          <Link className="text-link" href="/medical-team">Learn about our medical standards <ArrowRight size={17} /></Link>
        </div>
      </div>
    </section>
  );
}

export function SocialProofSection() {
  return (
    <section className="section social-proof" aria-labelledby="social-proof-title">
      <div className="section-shell social-proof-grid">
        <div>
          <p className="eyebrow">Patient experience</p>
          <h2 id="social-proof-title">Trust should be earned, not manufactured.</h2>
        </div>
        <div className="social-proof-panel">
          <span className="quote-mark" aria-hidden="true">“</span>
          <p>Verified patient experiences will appear here after consent, review and publication.</p>
          <div className="social-proof-standards">
            <span><ShieldCheck size={17} /> Consent-led</span>
            <span><BadgeCheck size={17} /> Verified</span>
            <span><HeartHandshake size={17} /> Plain-spoken</span>
          </div>
        </div>
      </div>
    </section>
  );
}
