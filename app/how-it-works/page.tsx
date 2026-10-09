import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  HeartHandshake,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { FinalCTA } from "@/components/site-components";
import "./how-it-works.css";

export const metadata: Metadata = {
  title: "How it works",
};

type JourneyStep = {
  number: string;
  title: string;
  copy: string;
  image: string;
  alt: string;
};

const journeyGroups: { title: string; steps: JourneyStep[] }[] = [
  {
    title: "Getting started",
    steps: [
      {
        number: "01",
        title: "Assessment",
        copy: "Share your goals, history, medicines and relevant metabolic information.",
        image: "/nest-assessment-editorial.png",
        alt: "A woman completing a private health assessment at home",
      },
      {
        number: "02",
        title: "Clinical evaluation",
        copy: "A qualified clinician reviews your information and discusses appropriate paths.",
        image: "/nest-clinician-editorial.png",
        alt: "A clinician reviewing information during a private consultation",
      },
      {
        number: "03",
        title: "Diagnostics",
        copy: "Investigations may be recommended where they are clinically relevant.",
        image: "/nest-diagnostics-editorial.png",
        alt: "A calm routine diagnostic appointment",
      },
    ],
  },
  {
    title: "Building your plan",
    steps: [
      {
        number: "04",
        title: "Treatment planning",
        copy: "Your plan can bring together nutrition, activity, monitoring and medical care.",
        image: "/nest-treatment-planning-editorial.png",
        alt: "A clinician and patient reviewing a care plan together",
      },
      {
        number: "05",
        title: "Medication where appropriate",
        copy: "Prescription treatment is considered only after individual assessment.",
        image: "/nest-medication-review-editorial.png",
        alt: "A clinician carefully reviewing treatment suitability",
      },
      {
        number: "06",
        title: "Protected delivery",
        copy: "Where applicable, product-specific handling and delivery processes are used.",
        image: "/nest-protected-delivery-editorial.png",
        alt: "Careful handling of a protected healthcare delivery",
      },
    ],
  },
  {
    title: "Staying supported",
    steps: [
      {
        number: "07",
        title: "Monitoring",
        copy: "Symptoms, progress and metabolic indicators are reviewed over time.",
        image: "/nest-monitoring-editorial.png",
        alt: "A man reviewing his care progress during a follow-up consultation",
      },
      {
        number: "08",
        title: "Ongoing support",
        copy: "Your care plan can change as your needs, response and goals evolve.",
        image: "/nest-consultation.png",
        alt: "A patient using a private digital care service at home",
      },
    ],
  },
];

const reassuranceItems = [
  { label: "Assessment first", icon: ClipboardCheck },
  { label: "Clinician reviewed", icon: Stethoscope },
  { label: "Prescription only when appropriate", icon: ShieldCheck },
  { label: "Ongoing support", icon: HeartHandshake },
] as const;

function EditorialHero() {
  return (
    <section className="how-hero" aria-labelledby="how-hero-title">
      <div className="how-hero-inner">
        <div className="how-hero-copy reveal">
          <p className="eyebrow">How Nest works</p>
          <h1 id="how-hero-title">Start with understanding. Progress with medical guidance.</h1>
          <p className="lede">A clear care journey that separates assessment, clinical decision-making and ongoing support.</p>
          <div className="button-row">
            <Link className="button primary" href="/assessment">Check My Eligibility <ArrowRight size={17} /></Link>
            <Link className="button secondary" href="/glp1-care">Learn About GLP-1 Care</Link>
          </div>
        </div>
        <div className="how-hero-visual reveal delay-1">
          <Image
            src="/glp1-titration-editorial.png"
            alt="An editorial care pathway showing gradual, clinically reviewed progress"
            fill
            priority
            sizes="(max-width: 900px) 100vw, 48vw"
          />
        </div>
      </div>
    </section>
  );
}

function ReassuranceStrip() {
  return (
    <section className="how-reassurance" aria-label="Care pathway principles">
      <div className="how-reassurance-inner">
        {reassuranceItems.map(({ label, icon: Icon }) => (
          <div className="how-reassurance-item" key={label}>
            <Icon size={20} strokeWidth={1.6} aria-hidden="true" />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function JourneyStepCard({ step, featured }: { step: JourneyStep; featured: boolean }) {
  return (
    <article className={`journey-card${featured ? " is-featured" : ""}`}>
      <div className="journey-card-image">
        <Image
          src={step.image}
          alt={step.alt}
          fill
          sizes={featured ? "(max-width: 760px) 100vw, 58vw" : "(max-width: 760px) 100vw, 38vw"}
        />
      </div>
      <div className="journey-card-copy">
        <span className="journey-card-number" aria-hidden="true">{step.number}</span>
        <div>
          <h3>{step.title}</h3>
          <p>{step.copy}</p>
        </div>
      </div>
    </article>
  );
}

function JourneyGroup({ title, steps, index }: { title: string; steps: JourneyStep[]; index: number }) {
  const featuredIndex = index === 1 ? 2 : 0;
  return (
    <section className={`journey-group journey-group-${index + 1}`} aria-labelledby={`journey-group-${index + 1}`}>
      <div className="section-shell journey-group-inner">
        <header className="journey-group-heading">
          <h2 id={`journey-group-${index + 1}`}>{title}</h2>
        </header>
        <div className={`journey-grid journey-grid-${steps.length}`}>
          {steps.map((step, stepIndex) => (
            <JourneyStepCard key={step.number} step={step} featured={stepIndex === featuredIndex} />
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <div className="how-page">
      <EditorialHero />
      <ReassuranceStrip />
      <div className="how-journey" aria-label="Your Nest care journey">
        {journeyGroups.map((group, index) => (
          <JourneyGroup key={group.title} title={group.title} steps={group.steps} index={index} />
        ))}
      </div>
      <FinalCTA />
    </div>
  );
}
