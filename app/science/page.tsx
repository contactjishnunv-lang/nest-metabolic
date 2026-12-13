import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Network, ShieldCheck } from "lucide-react";
import { FAQAccordion } from "@/components/site-components";
import { ScienceStory } from "./science-story";
import styles from "./science.module.css";

export const metadata: Metadata = {
  title: "The science of metabolic health",
  description: "Explore the connected systems clinicians may consider when understanding metabolic health.",
};

const faqs = [
  { q: "What does metabolic health mean?", a: "Metabolic health is a broad description of how connected systems manage energy, glucose, appetite, body composition and recovery. It cannot be reduced to one measurement." },
  { q: "Is weight the same as metabolic health?", a: "No. Weight can provide useful context, but it does not show body composition, blood markers, symptoms, sleep, activity or the wider clinical picture." },
  { q: "What is GLP-1?", a: "GLP-1 is a naturally occurring signalling hormone involved in appetite, digestion and glucose regulation. It is one part of a much larger metabolic network." },
  { q: "Why do clinicians consider more than BMI?", a: "BMI can be one screening measure, but clinical decisions may also consider health history, symptoms, medicines, investigations, body composition, goals and individual circumstances." },
  { q: "Can sleep and stress affect metabolism?", a: "Sleep, stress, movement and recovery can influence appetite, daily routines and metabolic markers. Their relevance differs from person to person." },
  { q: "Does learning about the science replace medical advice?", a: "No. This page is general education only. A qualified clinician should interpret personal symptoms, measurements and treatment options with you." },
];

export default function SciencePage() {
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <Image
          className={styles.heroBackground}
        src="/science-hero-central-v4.png"
          alt="A pearl-glass representation of connected metabolic systems above a calm mountain lake"
          fill
          priority
          sizes="100vw"
        />
        <div className={styles.heroAtmosphere} aria-hidden="true" />
        <div className={styles.shell + " " + styles.heroGrid}>
          <div className={styles.heroCopy}>
            <p className={styles.eyebrow}>The science</p>
            <h1>Metabolism is a network, not a single number.</h1>
            <p className={styles.heroLead}>An editorial overview of the systems clinicians may consider when understanding metabolic health.</p>
            <div className={styles.heroActions}>
              <Link className={styles.primaryAction} href="#core-systems">Explore the science <ArrowRight size={17} aria-hidden="true" /></Link>
              <Link className={styles.secondaryAction} href="/assessment">Check My Eligibility</Link>
            </div>
          </div>

          <figure className={styles.heroVisual}>
            <div className={styles.heroOrbit} aria-hidden="true">
              <span className={styles.heroOrbitNode}><i /></span>
              <span className={styles.heroOrbitNode}><i /></span>
              <span className={styles.heroOrbitNode}><i /></span>
              <span className={styles.heroOrbitNode}><i /></span>
              <span className={styles.heroOrbitNode}><i /></span>
              <span className={styles.heroOrbitNode}><i /></span>
            </div>
            <figcaption className={styles.heroCaption}>
              <Network size={18} aria-hidden="true" />
              <span><strong>Connected systems</strong>Interpreted in context</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <ScienceStory />

      <section className={styles.contextSection} id="metabolic-ecosystem">
        <div className={styles.shell + " " + styles.contextGrid}>
          <figure className={styles.contextVisual}>
            <Image
              src="/science-gut-brain-circuit.png"
              alt="A luminous illustrative circuit connecting the gut, brain and cellular signals"
              fill
              sizes="(max-width: 820px) 92vw, 50vw"
            />
          </figure>
          <div className={styles.contextCopy}>
            <h2>Each signal belongs to a bigger picture.</h2>
            <p>Appetite, sleep, glucose regulation, activity and body composition can influence one another. This visual is a simple orientation, not a diagnostic model.</p>
            <p className={styles.contextPrinciple}>A clear explanation should support a clinical conversation, not replace it.</p>
            <div className={styles.contextNotes}>
              <article>
                <h3>One signal within a wider system.</h3>
                <p>GLP-1 is a naturally occurring signalling hormone involved in appetite, digestion and glucose regulation. Its effects sit alongside many other biological and behavioural factors.</p>
              </article>
              <article>
                <h3>Measurements need interpretation.</h3>
                <p>Results can be useful, but they gain meaning when considered with symptoms, health history, medicines, goals and clinician judgement.</p>
              </article>
            </div>
            <span className={styles.reference}>Evidence reference available on publication</span>
          </div>
        </div>
      </section>

      <section className={styles.faqSection}>
        <div className={styles.shell + " " + styles.faqGrid}>
          <div className={styles.faqIntro}>
            <h2>A clearer place to begin.</h2>
            <p>Short explanations for common questions about metabolic science.</p>
          </div>
          <FAQAccordion items={faqs} />
        </div>
      </section>

      <section className={styles.closing}>
        <div className={styles.shell + " " + styles.closingGrid}>
          <div>
            <h2>Understanding your metabolism is a valuable first step.</h2>
            <p>A private assessment can help organise the wider picture before any treatment is considered.</p>
          </div>
          <div className={styles.closingActions}>
            <Link className={styles.primaryAction} href="/assessment">Check My Eligibility <ArrowRight size={17} aria-hidden="true" /></Link>
            <Link className={styles.closingLink} href="/how-it-works">See How ObeNext Works</Link>
            <span><ShieldCheck size={16} aria-hidden="true" />Educational, private and clinician-led</span>
          </div>
        </div>
      </section>
    </main>
  );
}
