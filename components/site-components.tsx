"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { FAQ, NestStep } from "@/lib/content";
import { Wordmark } from "@/components/header";

export function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) {
  return <div className="section-heading"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>{text && <p className="lede">{text}</p>}</div>;
}

export function StepTimeline({ steps }: { steps: NestStep[] }) {
  return <div className="step-timeline">{steps.map((step, index) => <article className="step-card" key={step.title}><span>0{index + 1}</span><h3>{step.title}</h3><p>{step.copy}</p></article>)}</div>;
}

/** One answer open at a time; the first question is open by default. */
export function FAQAccordion({ items }: { items: FAQ[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div className="faq">
      {items.map((item, index) => (
        <details
          key={item.q}
          open={openIndex === index}
          onToggle={(event) => {
            const isOpen = (event.currentTarget as HTMLDetailsElement).open;
            setOpenIndex((current) => (isOpen ? index : current === index ? null : current));
          }}
        >
          <summary>{item.q}</summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export function FinalCTA() {
  return <section className="final-cta"><div className="section-shell final-cta-inner"><div className="final-cta-copy"><h2>Start with an Initial <span>Metabolic Assessment.</span></h2><p className="lede">A standalone ₹499 service, with no obligation to join a continuing care membership.</p><Link className="button" href="/initial-consultation">View Assessment</Link></div></div></section>;
}

export function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/portal") || pathname === "/assessment" || pathname === "/glp1-review") return null;
  const columns = {
    ObeNext: [{ label: "About", href: "/about" }, { label: "How It Works", href: "/how-it-works" }, { label: "Careers", href: "/careers" }, { label: "Contact", href: "/contact" }],
    Care: [{ label: "Initial Consultation", href: "/initial-consultation" }, { label: "GLP-1 Care", href: "/glp1-care" }, { label: "Other Programmes", href: "/programmes" }, { label: "Metabolic Assessment", href: "/assessment" }, { label: "Prescription Assistance", href: "/prescription-assistance" }, { label: "Nutrition", href: "/nutrition" }, { label: "Diagnostics", href: "/diagnostics" }],
    Learn: [{ label: "Know Your Numbers", href: "/know-your-numbers" }, { label: "Measurement Guide", href: "/measurement-guide" }, { label: "Science", href: "/science" }, { label: "Safety", href: "/safety" }, { label: "FAQ", href: "/faq" }, { label: "Resources", href: "/resources" }],
    Legal: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Medical Disclaimer", href: "/medical-disclaimer" }, { label: "Telemedicine Policy", href: "/telemedicine-policy" }, { label: "Refund Policy", href: "/refund-policy" }, { label: "Grievance Contact", href: "/grievance-contact" }],
  };
  return <footer className="footer"><div className="footer-top"><div className="footer-brand"><Wordmark className="footer-wordmark" /><p className="lede">A protected place to understand and support your metabolic health.</p></div>{Object.entries(columns).map(([key, items]) => <nav key={key} aria-label={`${key} footer navigation`}><h3>{key}</h3><ul>{items.map((item) => <li key={item.href}><Link href={item.href}>{item.label}</Link></li>)}</ul></nav>)}</div><div className="footer-bottom"><span>© 2026 ObeNext. Development preview.</span><span>Legal company and grievance details pending verification.</span></div></footer>;
}

export function MobileStickyCTA() {
  const pathname = usePathname();
  if (pathname.startsWith("/portal")) return null;
  if (["/assessment", "/glp1-review", "/initial-consultation", "/post-consultation", "/prescription-assistance", "/pricing", "/programmes"].includes(pathname)) return null;
  return <div className="mobile-sticky"><Link className="button primary" href="/initial-consultation">Book Assessment</Link></div>;
}
