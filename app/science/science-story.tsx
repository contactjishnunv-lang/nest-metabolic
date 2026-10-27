"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import styles from "./science.module.css";

const topics = [
  { title: "Appetite regulation", copy: "Hunger is shaped by biological signals alongside routine, environment, medicines and lived experience.", motion: "appetite" },
  { title: "Satiety", copy: "Signals between the gut, brain and other systems contribute to the feeling of fullness after eating.", motion: "satiety" },
  { title: "Insulin regulation", copy: "Insulin supports glucose movement and storage. Patterns vary with health, food, activity and other factors.", motion: "insulin" },
  { title: "Body composition", copy: "Weight alone does not show the balance of fat, muscle, bone and fluid in the body.", motion: "composition" },
  { title: "Protein and muscle", copy: "Nutrition and appropriately planned activity can support lean mass during changes in weight.", motion: "muscle" },
  { title: "Sleep and activity", copy: "Sleep, movement, stress and recovery are part of the wider metabolic picture.", motion: "sleep" },
] as const;

type MotionStyle = CSSProperties & {
  "--topic-index": number;
  "--slice-position": string;
};

export function ScienceStory() {
  const [active, setActive] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const nodesRef = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const mobile = window.matchMedia("(max-width: 740px)");
    if (!viewport || !mobile.matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const next = Number((visible.target as HTMLElement).dataset.index);
        if (!Number.isNaN(next)) setActive(next);
      },
      { root: viewport, threshold: [0.45, 0.65, 0.85] },
    );

    nodesRef.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const moveLens = (event: ReactPointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--lens-rotate-y", `${x * 22}deg`);
    event.currentTarget.style.setProperty("--lens-rotate-x", `${y * -17}deg`);
    event.currentTarget.style.setProperty("--light-x", `${50 + x * 48}%`);
    event.currentTarget.style.setProperty("--light-y", `${36 + y * 38}%`);
  };

  const resetLens = (event: ReactPointerEvent<HTMLElement>) => {
    event.currentTarget.style.setProperty("--lens-rotate-y", "0deg");
    event.currentTarget.style.setProperty("--lens-rotate-x", "0deg");
  };

  return (
    <section className={styles.explorer} id="core-systems">
      <div className={styles.shell + " " + styles.explorerIntro}>
        <p className={styles.eyebrow}>One connected system</p>
        <h2>The science behind metabolic health.</h2>
        <p>Move across the six points to bring each scientific world into motion. The illustrations are conceptual and designed for general education.</p>
      </div>

      <div className={styles.passageViewport} ref={viewportRef}>
        <div className={styles.passagePanorama} data-active-topic={active}>
          <Image
            className={styles.panoramaArtwork}
            src="/science-panorama-v3.png"
            alt="A panoramic conceptual illustration connecting appetite, satiety, insulin, body composition, muscle, sleep and activity"
            width={2159}
            height={728}
            sizes="(max-width: 740px) 1200px, 100vw"
          />
          <div className={styles.panoramaVeil} aria-hidden="true" />

          <div className={styles.passageChapters} aria-hidden="true">
            <span>How your body regulates metabolism</span>
            <span>What supports metabolic health</span>
          </div>

          <div className={styles.passagePoints} role="list" aria-label="Six connected metabolic science topics">
            {topics.map((topic, index) => (
              <article
                className={styles.passagePoint}
                data-active={active === index ? "true" : "false"}
                data-index={index}
                data-motion={topic.motion}
                key={topic.title}
                onFocus={() => setActive(index)}
                onPointerDown={() => setActive(index)}
                onPointerEnter={() => setActive(index)}
                onPointerMove={moveLens}
                onPointerLeave={resetLens}
                ref={(node) => { nodesRef.current[index] = node; }}
                role="listitem"
                tabIndex={0}
                style={{ "--topic-index": index, "--slice-position": `${index * 20}%` } as MotionStyle}
                aria-label={`${topic.title}. ${topic.copy}`}
              >
                <div className={styles.motionLens} aria-hidden="true">
                  <div className={styles.lensArtwork} />
                  <div className={styles.lensRefraction} />
                  <div className={styles.topicMotion}>
                    {Array.from({ length: 9 }, (_, particle) => <span key={particle} />)}
                  </div>
                </div>

                <div className={styles.pointMarker} aria-hidden="true"><span /></div>
                <span className={styles.pointNumber}>{String(index + 1).padStart(2, "0")}</span>
                <h3>{topic.title}</h3>
                <p>{topic.copy}</p>
              </article>
            ))}
          </div>

          <p className={styles.activeAnnouncement} aria-live="polite">
            In motion: <strong>{topics[active].title}</strong>
          </p>
        </div>
      </div>
    </section>
  );
}
