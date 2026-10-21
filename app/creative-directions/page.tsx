import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import styles from "./creative-directions.module.css";

const directions = [
  {
    key: "A",
    title: "Editorial healthcare",
    tone: "Quiet, precise, publication-led",
    description: "A restrained medical journal aesthetic with confident typography, generous margins and documentary imagery.",
    className: styles.editorial,
    selected: false,
  },
  {
    key: "B",
    title: "Cinematic digital health",
    tone: "Immersive, high-contrast, atmospheric",
    description: "A visually assertive opening with full-bleed photography, deep navy fields and product moments that feel tangible.",
    className: styles.cinematic,
    selected: false,
  },
  {
    key: "C",
    title: "Modern welcoming clinical",
    tone: "Warm, clear, clinically reassuring",
    description: "A patient-first system balancing calm space, human photography and explicit clinical safeguards.",
    className: styles.welcoming,
    selected: true,
  },
] as const;

export const metadata = { title: "Creative Directions" };

export default function CreativeDirectionsPage() {
  return (
    <div className={styles.page}>
      <section className={styles.intro}>
        <p className={styles.kicker}>Nest Metabolic 3.0 · Local design study</p>
        <h1>Three ways to make care feel more considered.</h1>
        <p>
          Each direction preserves the same clinical facts and patient pathways. The difference is the emotional register: how quickly the experience creates confidence, clarity and calm.
        </p>
      </section>

      <section className={styles.grid} aria-label="Homepage creative directions">
        {directions.map((direction) => (
          <article className={`${styles.card} ${direction.className}`} key={direction.key}>
            <div className={styles.cardTop}>
              <span>{direction.key}</span>
              {direction.selected ? <b><Check size={14} /> Recommended</b> : null}
            </div>
            <div className={styles.mockup} aria-hidden="true">
              <div className={styles.mockNav}>Nest <i>Metabolic</i></div>
              <div className={styles.mockMedia}>
                <Image src={direction.key === "A" ? "/nest-clinician-editorial.png" : direction.key === "B" ? "/nest-creative-hero-v1.png" : "/nest-consultation.png"} alt="" fill sizes="33vw" />
              </div>
              <div className={styles.mockCopy}>
                <small>Doctor-led metabolic care</small>
                <strong>{direction.key === "A" ? "Begin with understanding." : direction.key === "B" ? "Care, reimagined around real life." : "A calmer way to begin metabolic care."}</strong>
                <span />
                <span />
              </div>
            </div>
            <p className={styles.tone}>{direction.tone}</p>
            <h2>{direction.title}</h2>
            <p>{direction.description}</p>
            {direction.selected ? <Link href="/homepage-candidate">Open the full candidate <ArrowRight size={16} /></Link> : null}
          </article>
        ))}
      </section>

      <section className={styles.decision}>
        <p className={styles.kicker}>Creative recommendation</p>
        <div>
          <h2>Select C, with one cinematic gesture.</h2>
          <p>Direction C is the most credible foundation for prospective patients. The candidate borrows Direction B’s immersive hero scale, but keeps C’s calmer hierarchy, explicit safeguards and approachable care journey.</p>
        </div>
        <Link className={styles.button} href="/homepage-candidate">Review selected homepage <ArrowRight size={17} /></Link>
      </section>
    </div>
  );
}
