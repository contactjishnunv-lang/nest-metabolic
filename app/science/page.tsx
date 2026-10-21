import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  Brain,
  CircleGauge,
  Dumbbell,
  HeartPulse,
  MoonStar,
  Network,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";
import { FAQAccordion } from "@/components/site-components";

export const metadata: Metadata = {
  title: "The science of metabolic health",
  description: "Explore the connected systems clinicians may consider when understanding metabolic health.",
};

type ScienceTopic = {
  title: string;
  copy: string;
  image: string;
  alt: string;
  icon: LucideIcon;
};

const topics: ScienceTopic[] = [
  { title: "Appetite regulation", copy: "Hunger is shaped by biological signals alongside routine, environment, medicines and lived experience.", image: "/glp1-appetite-editorial.png", alt: "An abstract editorial illustration of signals involved in appetite", icon: Brain },
  { title: "Satiety", copy: "Signals between the gut, brain and other systems contribute to the feeling of fullness after eating.", image: "/science-satiety-editorial.png", alt: "A calm person experiencing comfortable fullness after a nourishing meal", icon: Sparkles },
  { title: "Insulin regulation", copy: "Insulin supports glucose movement and storage. Patterns vary with health, food, activity and other factors.", image: "/science-insulin-editorial.png", alt: "Translucent forms moving through a softly layered blue pathway", icon: CircleGauge },
  { title: "Body composition", copy: "Weight alone does not show the balance of fat, muscle, bone and fluid in the body.", image: "/science-composition-editorial.png", alt: "A layered paper figure alongside nourishing food and movement", icon: HeartPulse },
  { title: "Protein and muscle", copy: "Nutrition and appropriately planned activity can support lean mass during changes in weight.", image: "/science-protein-muscle-editorial.png", alt: "A man using a resistance band alongside protein-rich nourishment", icon: Dumbbell },
  { title: "Sleep and activity", copy: "Sleep, movement, stress and recovery are part of the wider metabolic picture.", image: "/science-sleep-activity-editorial.png", alt: "An illustration connecting restorative sleep with daytime walking and activity", icon: MoonStar },
];

const ecosystem = [
  { label: "Appetite", icon: Brain },
  { label: "Satiety", icon: Sparkles },
  { label: "Insulin", icon: CircleGauge },
  { label: "Sleep", icon: MoonStar },
  { label: "Activity", icon: Activity },
  { label: "Body composition", icon: HeartPulse },
  { label: "Muscle", icon: Dumbbell },
  { label: "GLP-1", icon: Network },
];

const faqs = [
  { q: "What does metabolic health mean?", a: "Metabolic health is a broad description of how connected systems manage energy, glucose, appetite, body composition and recovery. It cannot be reduced to one measurement." },
  { q: "Is weight the same as metabolic health?", a: "No. Weight can provide useful context, but it does not show body composition, blood markers, symptoms, sleep, activity or the wider clinical picture." },
  { q: "What is GLP-1?", a: "GLP-1 is a naturally occurring signalling hormone involved in appetite, digestion and glucose regulation. It is one part of a much larger metabolic network." },
  { q: "Why do clinicians consider more than BMI?", a: "BMI can be one screening measure, but clinical decisions may also consider health history, symptoms, medicines, investigations, body composition, goals and individual circumstances." },
  { q: "Can sleep and stress affect metabolism?", a: "Sleep, stress, movement and recovery can influence appetite, daily routines and metabolic markers. Their relevance differs from person to person." },
  { q: "Does learning about the science replace medical advice?", a: "No. This page is general education only. A qualified clinician should interpret personal symptoms, measurements and treatment options with you." },
];

function ScienceTopicCard({ topic, index }: { topic: ScienceTopic; index: number }) {
  const Icon = topic.icon;
  return (
    <article className="science-topic-card">
      <div className="science-topic-image">
        <Image src={topic.image} alt={topic.alt} fill sizes="(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw" />
        <span>0{index + 1}</span>
      </div>
      <div className="science-topic-copy">
        <div className="science-topic-icon"><Icon size={19} aria-hidden="true" /></div>
        <h3>{topic.title}</h3>
        <p>{topic.copy}</p>
        <Link className="science-topic-link" href="#metabolic-ecosystem">
          Learn more <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export default function SciencePage() {
  return (
    <main className="science-page">
      <section className="science-hero">
        <div className="section-shell science-hero-grid">
          <div className="science-hero-copy reveal">
            <p className="eyebrow">The science</p>
            <h1>Metabolism is a network, not a single number.</h1>
            <p className="lede">An editorial overview of the systems clinicians may consider when understanding metabolic health.</p>
            <div className="button-row">
              <Link className="button primary" href="#core-systems">Explore the science <ArrowRight size={17} /></Link>
              <Link className="button secondary" href="/assessment">Check My Eligibility</Link>
            </div>
          </div>
          <div className="science-hero-visual reveal">
            <Image src="/science-network-editorial.png" alt="An abstract network of softly connected metabolic signals" fill priority sizes="(max-width: 980px) 92vw, 48vw" />
            <div className="science-hero-note"><Network size={19} /><span>Connected systems<small>Interpreted in context</small></span></div>
          </div>
        </div>
      </section>

      <section className="science-principles" aria-label="Science principles">
        <div className="section-shell">
          <div><Network size={20} /><span><strong>Systems, not snapshots</strong>One result rarely tells the whole story.</span></div>
          <div><HeartPulse size={20} /><span><strong>Context matters</strong>History, symptoms and goals shape interpretation.</span></div>
          <div><Stethoscope size={20} /><span><strong>Clinician interpreted</strong>Evidence is considered with the individual.</span></div>
        </div>
      </section>

      <section className="section-shell science-core" id="core-systems">
        <div className="science-section-heading">
          <div><p className="eyebrow">Core systems</p><h2>A wider view of metabolic health.</h2></div>
          <p className="lede">These systems overlap. Understanding the relationships between them can be more useful than treating any one measure in isolation.</p>
        </div>
        <div className="science-topic-grid">
          {topics.map((topic, index) => <ScienceTopicCard key={topic.title} topic={topic} index={index} />)}
        </div>
      </section>

      <section className="science-ecosystem-section" id="metabolic-ecosystem">
        <div className="section-shell science-ecosystem-grid">
          <div className="science-ecosystem-copy">
            <p className="eyebrow">The metabolic ecosystem</p>
            <h2>Each signal belongs to a bigger picture.</h2>
            <p className="lede">Appetite, sleep, glucose regulation, activity and body composition can influence one another. The diagram is a simple orientation—not a diagnostic model.</p>
            <span className="science-reference">Evidence reference available on publication</span>
          </div>
          <div className="science-ecosystem" aria-label="Eight connected themes around metabolic health">
            <div className="science-ecosystem-rings" aria-hidden="true" />
            <div className="science-ecosystem-center"><Network size={26} /><strong>Metabolic<br />Health</strong></div>
            {ecosystem.map(({ label, icon: Icon }, index) => (
              <div className={`science-ecosystem-item ecosystem-position-${index + 1}`} key={label}>
                <Icon size={18} aria-hidden="true" /><span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="science-deeper">
        <div className="section-shell">
          <div className="science-section-heading science-section-heading-light">
            <div><p className="eyebrow">Deeper science</p><h2>Two ideas worth understanding.</h2></div>
            <p className="lede">A clear explanation should support a clinical conversation—not replace it.</p>
          </div>
          <div className="science-deeper-grid">
            <article className="science-editorial-card">
              <div className="science-editorial-image"><Image src="/science-glp1-physiology-editorial.png" alt="An elegant biological pathway connecting digestive, appetite and glucose signals" fill sizes="(max-width: 800px) 100vw, 50vw" /></div>
              <div className="science-editorial-copy">
                <p className="eyebrow">01 · GLP-1 physiology</p>
                <h3>One signal within a wider system.</h3>
                <p>GLP-1 is a naturally occurring signalling hormone involved in appetite, digestion and glucose regulation. Its effects sit alongside many other biological and behavioural factors.</p>
                <span className="science-reference">Evidence reference available on publication</span>
              </div>
            </article>
            <article className="science-editorial-card science-editorial-card-reverse">
              <div className="science-editorial-image"><Image src="/science-clinical-context-editorial.png" alt="A male clinician reviewing a patient's wider health context during a consultation" fill sizes="(max-width: 800px) 100vw, 50vw" /></div>
              <div className="science-editorial-copy">
                <p className="eyebrow">02 · Clinical context</p>
                <h3>Measurements need interpretation.</h3>
                <p>Results can be useful, but they gain meaning when considered with symptoms, health history, medicines, goals and clinician judgement.</p>
                <span className="science-reference">Evidence reference available on publication</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="science-faq">
        <div className="section-shell science-faq-grid">
          <div><p className="eyebrow">Questions, answered</p><h2>A clearer place to begin.</h2><p className="lede">Short explanations for common questions about metabolic science.</p></div>
          <FAQAccordion items={faqs} />
        </div>
      </section>

      <section className="science-closing">
        <div className="section-shell science-closing-grid">
          <div>
            <p className="eyebrow">Your next step</p>
            <h2>Understanding your metabolism is a valuable first step.</h2>
            <p className="lede">A private assessment can help organise the wider picture before any treatment is considered.</p>
          </div>
          <div className="science-closing-actions">
            <Link className="button" href="/assessment">Check My Eligibility <ArrowRight size={17} /></Link>
            <Link className="science-closing-link" href="/how-it-works">See How Nest Works</Link>
            <span><ShieldCheck size={16} /> Educational, private and clinician-led</span>
          </div>
        </div>
      </section>
    </main>
  );
}
