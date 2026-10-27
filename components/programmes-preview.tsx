import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bone, Brain, HeartPulse } from "lucide-react";

const previewAreas = [
  { icon: HeartPulse, label: "Diabetes, thyroid and metabolic health" },
  { icon: Brain, label: "Women’s, men’s and pituitary hormones" },
  { icon: Bone, label: "Bone and mineral metabolism" },
] as const;

export function ProgrammesPreview() {
  return (
    <section className="section home-programmes-preview" id="future-programmes" aria-labelledby="home-programmes-title">
      <div className="section-shell home-programmes-grid">
        <div className="home-programmes-image">
          <Image
            src="/programmes-home-preview.png"
            alt="A multidisciplinary care team planning future endocrine programmes together"
            fill
            sizes="(max-width: 760px) 100vw, 42vw"
            loading="lazy"
          />
          <span>Coming Soon</span>
        </div>
        <div className="home-programmes-copy">
          <p className="eyebrow">Our care is growing</p>
          <h2 id="home-programmes-title">Thoughtful expansion, with clinical scope defined first.</h2>
          <p className="lede">Seven new endocrine and metabolic programme areas are being planned. They are not yet available to book.</p>
          <ul>
            {previewAreas.map(({ icon: Icon, label }) => <li key={label}><Icon aria-hidden="true" /><span>{label}</span></li>)}
          </ul>
          <Link className="text-link" href="/programmes">Explore future programmes <ArrowRight size={17} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
