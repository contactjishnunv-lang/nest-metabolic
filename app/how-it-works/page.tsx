import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { FinalCTA } from "@/components/site-components";
import { HowNestWorksStory } from "@/components/how-nest-works-story";
import "./how-it-works.css";

export const metadata: Metadata = {
  title: "How it works",
};

function EditorialHero() {
  return (
    <section className="how-hero" aria-labelledby="how-hero-title">
      <div className="how-hero-scrim" aria-hidden="true" />
      <div className="how-hero-inner">
        <div className="how-hero-copy reveal">
          <p className="eyebrow">How ObeNext works</p>
          <h1 id="how-hero-title">Start with understanding. Progress with medical guidance.</h1>
          <p className="lede">A clear ₹499 assessment journey that accepts existing reports, supports patients without reports and keeps testing clinician-directed.</p>
          <div className="button-row">
            <Link className="button primary" href="/assessment">Check My Eligibility <ArrowRight size={17} /></Link>
            <Link className="button secondary" href="/glp1-care">Learn About GLP-1 Care</Link>
          </div>
        </div>
      </div>
      <div className="how-hero-media" aria-hidden="true">
        <Image
          src="/understanding-leads-to-progress.png"
          alt=""
          width={1858}
          height={846}
          fetchPriority="high"
          sizes="(max-width: 672px) 218vw, (max-width: 1100px) 1461px, (max-width: 1366px) and (hover: none) and (pointer: coarse) 1461px, 100vw"
        />
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <div className="how-page">
      <div className="how-opening-flow">
        <EditorialHero />
        <HowNestWorksStory />
      </div>
      <FinalCTA />
    </div>
  );
}
