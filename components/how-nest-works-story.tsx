"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  ChartNoAxesCombined,
  ClipboardCheck,
  FileText,
  FlaskConical,
  HeartHandshake,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CARE_PLAN_SUPPORT } from "@/lib/care-plans";

type StoryStep = {
  id: string;
  number: string;
  chapter: "Getting started" | "Building your plan" | "Staying supported";
  title: string;
  description: string;
  image: string;
  alt: string;
  icon: LucideIcon;
};

const storySteps: StoryStep[] = [
  {
    id: "preliminary-information",
    number: "01",
    chapter: "Getting started",
    title: "Preliminary information",
    description: "Share your goals, history, medicines and the support you are seeking.",
    image: "/nest-assessment-editorial.png",
    alt: "A woman completing a private health assessment at home",
    icon: ClipboardCheck,
  },
  {
    id: "existing-reports",
    number: "02",
    chapter: "Getting started",
    title: "Existing reports",
    description: "Bring reports from a qualified laboratory if available, provide them later or continue without them.",
    image: "/nest-clinician-editorial.png",
    alt: "A clinician reviewing information during a private consultation",
    icon: FileText,
  },
  {
    id: "initial-assessment",
    number: "03",
    chapter: "Getting started",
    title: "Initial assessment",
    description: "Meet a doctor through the standalone ₹499 service. Membership is not required.",
    image: "/nest-diagnostics-editorial.png",
    alt: "A calm routine diagnostic appointment",
    icon: Stethoscope,
  },
  {
    id: "clinician-directed-tests",
    number: "04",
    chapter: "Building your plan",
    title: "Clinician-directed tests",
    description: "If more information is needed, your doctor requests specific investigations and explains why.",
    image: "/nest-treatment-planning-editorial.png",
    alt: "A clinician and patient reviewing a care plan together",
    icon: FlaskConical,
  },
  {
    id: "laboratory-choice",
    number: "05",
    chapter: "Building your plan",
    title: "Laboratory choice",
    description: "Use your own suitable laboratory. Future partner booking appears only after approved integration.",
    image: "/nest-medication-review-editorial.png",
    alt: "A clinician carefully reviewing treatment suitability",
    icon: Building2,
  },
  {
    id: "follow-up-scope",
    number: "06",
    chapter: "Building your plan",
    title: "Follow-up scope",
    description: "Any results review or further consultation follows a separately approved clinical and commercial policy.",
    image: "/nest-protected-delivery-editorial.png",
    alt: "Careful handling of a protected healthcare delivery",
    icon: ChartNoAxesCombined,
  },
  {
    id: "assessment-completion",
    number: "07",
    chapter: "Staying supported",
    title: "Assessment completion",
    description: "The assessment closes only after the appropriate clinical step, not merely when the first appointment ends.",
    image: "/nest-monitoring-editorial.png",
    alt: "A patient reviewing progress during a follow-up consultation",
    icon: BadgeCheck,
  },
  {
    id: "optional-continuing-care",
    number: "08",
    chapter: "Staying supported",
    title: "Optional continuing care",
    description: `Choose ObeNext Start or ObeNext Progress, both with ${CARE_PLAN_SUPPORT}, or continue without membership. A prescription never depends on joining.`,
    image: "/nest-consultation.png",
    alt: "A patient using a private digital care service at home",
    icon: HeartHandshake,
  },
];

const chapterFirstStep = new Set([0, 3, 6]);

export function HowNestWorksStory() {
  const [activeIndex, setActiveIndex] = useState(0);
  const stepElements = useRef<(HTMLElement | null)[]>([]);
  const activeStep = storySteps[activeIndex];

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;
        const index = Number((visible.target as HTMLElement).dataset.storyIndex);
        if (Number.isFinite(index)) setActiveIndex(index);
      },
      { rootMargin: "-22% 0px -34% 0px", threshold: [0.2, 0.45, 0.7] },
    );

    stepElements.current.forEach((element) => element && observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <section className="how-story" aria-labelledby="how-story-title">
      <header className="how-story-intro section-shell">
        <p className="eyebrow">Your care journey</p>
        <h2 id="how-story-title">One clear path, guided one step at a time.</h2>
        <p className="lede">Begin with the information you have. Your doctor guides what comes next, and continuing care remains your choice.</p>
      </header>

      <div className="how-story-layout">
        <div className="how-story-narrative">
          {storySteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <article
                className={`how-story-step${activeIndex === index ? " is-active" : ""}`}
                data-story-index={index}
                id={`journey-${step.id}`}
                key={step.id}
                ref={(element) => { stepElements.current[index] = element; }}
              >
                {chapterFirstStep.has(index) ? <p className="how-story-chapter">{step.chapter}</p> : null}
                <div className="how-story-step-marker" aria-hidden="true"><span>{step.number}</span><Icon size={18} strokeWidth={1.6} /></div>
                <div className="how-story-step-copy">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                  {index === 0 ? <Link className="text-link" href="/assessment">Begin preliminary information <ArrowRight size={16} /></Link> : null}
                </div>
                <div className="how-story-mobile-media">
                  <Image src={step.image} alt={step.alt} fill sizes="(max-width: 760px) 100vw, 1px" />
                </div>
              </article>
            );
          })}
        </div>

        <div className="how-story-device-column">
          <div className="how-story-device">
            <div className="how-story-device-camera" aria-hidden="true" />
            <div className="how-story-device-screen">
              <header className="how-story-device-header">
                <div><span>ObeNext</span><small>Your metabolic care journey</small></div>
                <b>{activeStep.chapter}</b>
              </header>

              <div className="how-story-device-media" key={activeStep.id}>
                <Image src={activeStep.image} alt={activeStep.alt} fill priority={activeIndex === 0} sizes="(max-width: 1100px) 52vw, 680px" />
                <div className="how-story-device-caption" aria-live="polite" aria-atomic="true">
                  <span>{activeStep.number}</span>
                  <div><small>Current step</small><strong>{activeStep.title}</strong></div>
                </div>
              </div>

              <div className="how-story-progress" style={{ "--story-progress": `${((activeIndex + 1) / storySteps.length) * 100}%` } as CSSProperties}>
                <div className="how-story-progress-track" aria-hidden="true"><i /></div>
                <ol>
                  {storySteps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <li className={index === activeIndex ? "is-active" : index < activeIndex ? "is-complete" : ""} aria-current={index === activeIndex ? "step" : undefined} key={step.id}>
                        <span>{step.number}</span>
                        <div><strong>{step.title}</strong><small>{step.chapter}</small></div>
                        <Icon size={17} strokeWidth={1.6} aria-hidden="true" />
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
