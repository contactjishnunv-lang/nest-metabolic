"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Activity,
  Dna,
  Gauge,
  MoonStar,
  RefreshCw,
  Scale,
  type LucideIcon,
} from "lucide-react";

type MetabolicFactor = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

const metabolicFactors: MetabolicFactor[] = [
  {
    id: "satiety",
    title: "Satiety",
    description:
      "How satisfied you feel after eating and how appetite signals influence your metabolic health.",
    icon: Gauge,
  },
  {
    id: "sleep",
    title: "Sleep",
    description:
      "Rest and recovery influence appetite, hormones and metabolic regulation.",
    icon: MoonStar,
  },
  {
    id: "activity",
    title: "Activity",
    description:
      "Movement supports energy expenditure, insulin sensitivity and overall metabolic health.",
    icon: Activity,
  },
  {
    id: "hormones",
    title: "Hormones",
    description:
      "Hormonal signals help regulate appetite, energy use and metabolic processes.",
    icon: RefreshCw,
  },
  {
    id: "genetics",
    title: "Genetics",
    description:
      "Your biological blueprint can influence how your body responds to nutrition, activity and treatment.",
    icon: Dna,
  },
  {
    id: "body-composition",
    title: "Body Composition",
    description:
      "The balance of muscle, fat and other tissues influences how your body uses and stores energy.",
    icon: Scale,
  },
];

export function MetabolicEcosystem() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredFactor, setHoveredFactor] = useState<string | null>(null);
  const [focusedFactor, setFocusedFactor] = useState<string | null>(null);
  const [pinnedFactor, setPinnedFactor] = useState<string | null>(null);
  const activeId = hoveredFactor ?? focusedFactor ?? pinnedFactor;
  const activeFactor = metabolicFactors.find((factor) => factor.id === activeId);

  useEffect(() => {
    const clearOnOutsideClick = (event: PointerEvent) => {
      const target = event.target as Element;
      if (!target.closest(".metabolic-factor") && !target.closest(".metabolic-factor-detail")) {
        setPinnedFactor(null);
      }
    };
    const clearOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPinnedFactor(null);
        setHoveredFactor(null);
        setFocusedFactor(null);
      }
    };

    document.addEventListener("pointerdown", clearOnOutsideClick);
    document.addEventListener("keydown", clearOnEscape);
    return () => {
      document.removeEventListener("pointerdown", clearOnOutsideClick);
      document.removeEventListener("keydown", clearOnEscape);
    };
  }, []);

  return (
    <section ref={sectionRef} className="metabolic-ecosystem section" aria-labelledby="metabolic-ecosystem-title">
      <div className="metabolic-ecosystem-inner">
        <header className="metabolic-ecosystem-heading">
          <p className="eyebrow">ObeNext</p>
          <h2 id="metabolic-ecosystem-title">Your metabolism is an ecosystem</h2>
          <p className="lede">
            Multiple factors work together to influence your metabolic health.<br />
            At ObeNext, we look at the full picture, so you can feel your best for the long term.
          </p>
        </header>

        <div className={`metabolic-composition${activeId ? " has-active" : ""}`}>
          <svg className="metabolic-connectors" viewBox="0 0 1200 700" aria-hidden="true" preserveAspectRatio="none">
            <path className={activeId === "satiety" ? "is-active" : ""} d="M600 94 C600 160 600 205 600 245" />
            <path className={activeId === "sleep" ? "is-active" : ""} d="M910 194 C830 212 790 254 742 292" />
            <path className={activeId === "activity" ? "is-active" : ""} d="M920 492 C840 474 790 438 742 405" />
            <path className={activeId === "hormones" ? "is-active" : ""} d="M600 626 C600 558 600 518 600 472" />
            <path className={activeId === "genetics" ? "is-active" : ""} d="M280 492 C360 474 410 438 458 405" />
            <path className={activeId === "body-composition" ? "is-active" : ""} d="M290 194 C370 212 410 254 458 292" />
            <circle className={activeId === "satiety" ? "is-active" : ""} cx="600" cy="245" r="3" />
            <circle className={activeId === "sleep" ? "is-active" : ""} cx="742" cy="292" r="3" />
            <circle className={activeId === "activity" ? "is-active" : ""} cx="742" cy="405" r="3" />
            <circle className={activeId === "hormones" ? "is-active" : ""} cx="600" cy="472" r="3" />
            <circle className={activeId === "genetics" ? "is-active" : ""} cx="458" cy="405" r="3" />
            <circle className={activeId === "body-composition" ? "is-active" : ""} cx="458" cy="292" r="3" />
          </svg>

          <div className="metabolic-artwork" aria-hidden="true">
            <Image className="metabolic-artwork-image" src="/nest-metabolic-ecosystem-v2.png" alt="" fill sizes="390px" />
            {metabolicFactors.map((factor, index) => (
              <span
                className={`ecosystem-layer layer-${index + 1}${activeId === factor.id ? " is-active" : ""}`}
                key={factor.id}
              />
            ))}
            <div className="ecosystem-core">Metabolic<br />Health</div>
          </div>

          <p className="metabolic-helper">
            <span className="desktop-instruction">Hover to explore</span>
            <span className="mobile-instruction">Tap a factor to explore</span>
          </p>

          <div className="metabolic-factor-list">
            {metabolicFactors.map((factor) => {
              const Icon = factor.icon;
              const isActive = activeId === factor.id;
              return (
                <button
                  type="button"
                  className={`metabolic-factor factor-${factor.id}${isActive ? " is-active" : ""}`}
                  key={factor.id}
                  aria-label={`Explore ${factor.title} and metabolic health`}
                  aria-expanded={isActive}
                  aria-controls="metabolic-factor-detail"
                  onMouseEnter={() => setHoveredFactor(factor.id)}
                  onMouseLeave={() => setHoveredFactor(null)}
                  onFocus={() => setFocusedFactor(factor.id)}
                  onBlur={() => setFocusedFactor(null)}
                  onClick={() => setPinnedFactor((current) => current === factor.id ? null : factor.id)}
                >
                  <span className="factor-node"><Icon size={19} strokeWidth={1.7} /></span>
                  <span className="factor-title">{factor.title}</span>
                </button>
              );
            })}
          </div>

          <div
            id="metabolic-factor-detail"
            className={`metabolic-factor-detail${activeFactor ? ` detail-${activeFactor.id} is-visible` : ""}`}
            aria-live="polite"
          >
            {activeFactor && (
              <>
                <span className="detail-icon" aria-hidden="true">
                  <activeFactor.icon size={18} strokeWidth={1.7} />
                </span>
                <div>
                  <h3>{activeFactor.title}</h3>
                  <p>{activeFactor.description}</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
