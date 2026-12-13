"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { KYN_COPY as T } from "@/lib/know-your-numbers/copy.en";
import { GUIDE_ORDER, GuideContent } from "./measurement-guide";
import type { FigureSex } from "./measure-figure";
import styles from "./kyn.module.css";

export function MeasurementGuidePage() {
  const [sex, setSex] = useState<FigureSex>("female");
  return (
    <div className={styles.guidePage}>
      <div className={styles.guideToolbar}>
        <nav aria-label="Measurements" className={styles.guideJump}>
          {GUIDE_ORDER.map((id) => <a key={id} href={`#guide-${id}`}>{T.guides[id].title}</a>)}
        </nav>
        <div className={styles.segmented} role="radiogroup" aria-label={T.guidePage.figureToggle}>
          {(["female", "male"] as const).map((s) => (
            <label key={s} className={sex === s ? styles.segActive : undefined}>
              <input type="radio" name="guide-figure" value={s} checked={sex === s} onChange={() => setSex(s)} />
              {T.sexOptions[s]}
            </label>
          ))}
        </div>
      </div>
      <div className={styles.commonRulesBox}>
        <b>For every tape measurement</b>
        <ul className={styles.commonRules}>{T.commonRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
      </div>
      {GUIDE_ORDER.map((id) => (
        <section key={id} id={`guide-${id}`} className={styles.guideSection} aria-labelledby={`guide-${id}-title`}>
          <h2 id={`guide-${id}-title`}>{T.guides[id].title}</h2>
          <GuideContent id={id} sex={sex} />
        </section>
      ))}
      <Link className={styles.openFull} href="/know-your-numbers"><ArrowLeft size={14} aria-hidden="true" /> {T.guidePage.back}</Link>
    </div>
  );
}
