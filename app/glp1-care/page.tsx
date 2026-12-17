import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Stethoscope,
} from "lucide-react";
import { FAQAccordion } from "@/components/site-components";
import styles from "./hero.module.css";

export const metadata: Metadata = {
  title: "GLP-1 care",
  description: "Plain-language education about GLP-1 pathways, treatment suitability, monitoring and clinician-led care.",
};

const educationGroups = [
  {
    eyebrow: "The pathway",
    title: "What to understand first",
    text: "Three simple ideas that can help make GLP-1 care easier to understand.",
    cards: [
      {
        title: "What GLP-1 means",
        copy: "GLP-1 is a natural body pathway involved in hunger, fullness, digestion and blood sugar regulation.",
        image: "/glp1-pathway-editorial.png",
        alt: "An abstract illustration of connected pathways through the body",
        icon: Activity,
      },
      {
        title: "Why appetite may change",
        copy: "GLP-1 signalling can affect hunger and fullness. Individual response and suitability vary.",
        image: "/glp1-appetite-editorial.png",
        alt: "An editorial illustration representing appetite and fullness signals",
        icon: HeartPulse,
      },
      {
        title: "Why titration is gradual",
        copy: "When prescribed, doses may be adjusted gradually so a clinician can review tolerability and response.",
        image: "/glp1-titration-editorial.png",
        alt: "A calm illustration representing gradual, reviewed progression",
        icon: CheckCircle2,
      },
    ],
  },
  {
    eyebrow: "The care around it",
    title: "What care may involve",
    text: "Treatment decisions sit within a wider process of review, monitoring and follow-up.",
    cards: [
      {
        title: "Clinician oversight",
        copy: "Prescription decisions require an individual medical assessment. Treatment is not guaranteed.",
        image: "/nest-clinician-editorial.png",
        alt: "A clinician providing care through a private consultation",
        icon: Stethoscope,
      },
      {
        title: "Common side effects",
        copy: "Digestive symptom can occur. Our healthcare professionals will explain what to expect during treatment and which symptoms need prompt medical attention.",
        image: "/nest-assessment-editorial.png",
        alt: "A woman reviewing private health guidance at home",
        icon: HeartPulse,
      },
      {
        title: "Expected monitoring",
        copy: "Care may include symptom review, progress checks, relevant measurements and clinical follow-up.",
        image: "/nest-diagnostics-editorial.png",
        alt: "A calm routine diagnostic appointment",
        icon: Activity,
      },
    ],
  },
] as const;

const faqs = [
  { q: "Is GLP-1 care suitable for everyone?", a: "No. Suitability varies and depends on an individual clinical assessment, health history and other relevant factors." },
  { q: "Why is treatment started gradually?", a: "When prescribed, a clinician may adjust treatment gradually so they can review tolerability and response." },
  { q: "Who decides whether treatment is appropriate?", a: "A qualified prescribing clinician must assess whether any prescription treatment is appropriate for you." },
  { q: "What happens if I experience side effects?", a: "Follow the guidance in your care plan and contact your clinician about persistent, worsening or concerning symptoms. Seek urgent medical help if you feel acutely unwell." },
  { q: "Will I need ongoing monitoring?", a: "Monitoring needs vary. Care may include symptom reviews, progress checks, relevant measurements and clinical follow-up." },
];

function EducationalCard({
  card,
  index,
  cinematic,
}: {
  card: (typeof educationGroups)[number]["cards"][number];
  index: number;
  cinematic?: boolean;
}) {
  const Icon = card.icon;
  return (
    <article className={`glp1-education-card${cinematic ? " glp1-education-card-cinematic" : ""}`}>
      <div
        className={`glp1-card-image${cinematic ? ` glp1-card-image-reference glp1-card-image-reference-${index + 1}` : ""}`}
        {...(cinematic ? { role: "img", "aria-label": card.alt } : {})}
      >
        {!cinematic && <Image src={card.image} alt={card.alt} fill sizes="(max-width: 720px) 100vw, 33vw" />}
        {!cinematic && <span className="glp1-card-number">0{index + 1}</span>}
      </div>
      <div className="glp1-card-copy">
        <span className="glp1-card-icon"><Icon size={19} strokeWidth={1.7} /></span>
        <h3>{card.title}</h3>
        <p>{card.copy}</p>
        <span className="glp1-learn">Understand this point <ArrowRight size={14} /></span>
      </div>
    </article>
  );
}

export default function Page() {
  return (
    <main className="glp1-page">
      <section className={styles.hero} aria-labelledby="glp1-hero-title">
        <div className={styles.layout}>
          <div className={`${styles.copy} reveal`}>
            <p className="eyebrow">GLP-1 care</p>
            <h1 id="glp1-hero-title">Understand the pathway before considering treatment.</h1>
            <p className="lede">A plain-language guide to how GLP-1 signalling works, why clinical review matters and what supported care may involve.</p>
          </div>
          <Image
            className={styles.portrait}
            src="/glp1-care-portrait.png"
            alt="Illustration showing connected brain, stomach and digestive pathways"
            width={1136}
            height={1384}
            fetchPriority="high"
            sizes="(max-width: 416px) 100vw, (max-width: 920px) 416px, (max-width: 1130px) 384px, (max-width: 1600px) 34vw, 544px"
          />
        </div>
      </section>

      {educationGroups.map((group, groupIndex) => (
        <section
          className={`glp1-education-section section glp1-group-${groupIndex + 1}`}
          id={groupIndex === 0 ? "how-it-works" : undefined}
          key={group.title}
        >
          <div className="section-shell">
            <div className="glp1-section-heading">
              <div><p className="eyebrow">{group.eyebrow}</p><h2>{group.title}</h2></div>
              <p className="lede">{group.text}</p>
            </div>
            <div className="glp1-card-grid">
              {group.cards.map((card, index) => (
                <EducationalCard
                  card={card}
                  index={index}
                  cinematic={groupIndex === 0}
                  key={card.title}
                />
              ))}
            </div>
          </div>
        </section>
      ))}

      <section className="section glp1-faq">
        <div className="section-shell glp1-faq-grid">
          <div><p className="eyebrow">Questions, answered</p><h2>Clarity before a decision.</h2><p className="lede">Short answers to the questions people often ask before exploring GLP-1 care.</p></div>
          <FAQAccordion items={faqs} />
        </div>
      </section>

      <section className="glp1-closing">
        <div className="section-shell glp1-closing-grid">
          <div><p className="eyebrow">Your next step</p><h2>Start with understanding.</h2><p className="lede">Learn how care works, then take the next step through a private clinical assessment.</p></div>
          <div className="glp1-closing-actions"><Link className="button" href="/assessment">Check My Eligibility</Link><Link className="glp1-closing-link" href="/how-it-works">See How ObeNext Works <ArrowRight size={16} /></Link></div>
        </div>
      </section>
    </main>
  );
}
