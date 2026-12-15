import { ArrowRight } from "lucide-react";
import type { EnergyResult } from "@/lib/know-your-numbers/calculate";
import { KYN_CONFIG } from "@/lib/know-your-numbers/thresholds";
import { KYN_COPY as T } from "@/lib/know-your-numbers/copy.en";
import styles from "./kyn.module.css";

const kcal = (v: number) => v.toLocaleString("en-IN");

/** Semi-circular gauge with the BMR value in the centre. */
function BmrGauge({ bmr, percent }: { bmr: number; percent: number }) {
  const { min, max } = KYN_CONFIG.energy.bmrGauge;
  const r = 80, cx = 100, cy = 96;
  const arc = (p: number) => {
    const a = Math.PI * (1 - p / 100);
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  };
  const [ex, ey] = arc(percent);
  const track = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const fill = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
  return (
    <svg viewBox="0 0 200 118" className={styles.energyGauge} role="img" aria-label={`${T.bmr.gaugeLabel}: ${kcal(bmr)} ${T.bmr.unit}`}>
      <defs>
        <linearGradient id="kyn-bmr-grad" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#47a063" />
          <stop offset=".6" stopColor="#8cc63f" />
          <stop offset="1" stopColor="#c6e46f" />
        </linearGradient>
      </defs>
      <path d={track} fill="none" stroke="#e2eedb" strokeWidth="16" strokeLinecap="round" />
      {percent > 0 ? <path d={fill} fill="none" stroke="url(#kyn-bmr-grad)" strokeWidth="16" strokeLinecap="round" /> : null}
      <circle cx={ex} cy={ey} r="9" fill="#fff" stroke="#1f4a2c" strokeWidth="3" />
      <text x={cx} y={cy - 18} textAnchor="middle" fontSize="26" fontWeight="800" fill="#0f2a1d">{kcal(bmr)}</text>
      <text x={cx} y={cy + 2} textAnchor="middle" fontSize="11" fill="#566b5b">{T.bmr.unit}</text>
      <text x={cx - r} y={cy + 18} textAnchor="middle" fontSize="9" fill="#566b5b">{kcal(min)}</text>
      <text x={cx + r} y={cy + 18} textAnchor="middle" fontSize="9" fill="#566b5b">{kcal(max)}</text>
    </svg>
  );
}

export function EnergyCards({ energy, pregnant, onChooseActivity }: { energy: EnergyResult; pregnant: boolean; onChooseActivity: () => void }) {
  if (energy.state === "invalid") {
    return (
      <article className={`${styles.card} ${styles.cardEmpty}`}>
        <h3>{T.bmr.title}</h3>
        <p>{T.bmr.invalid}</p>
      </article>
    );
  }
  const { bmr, bmrPercent, tdee } = energy;
  return (
    <>
      <article className={styles.card}>
        <header>
          <h3>{T.bmr.title}</h3>
          <span className={styles.estimateTag}>{T.bmr.estimateTag}</span>
        </header>
        <BmrGauge bmr={bmr} percent={bmrPercent} />
        <p className={styles.explain}>{T.bmr.explain}</p>
        {pregnant ? <p className={styles.callout}>{T.bmr.pregnancy}</p> : null}
        <p className={styles.footnote}>{T.bmr.footnote}</p>
      </article>

      {tdee ? (
        <article className={styles.card}>
          <header>
            <h3>{T.tdee.title}</h3>
            <strong className={styles.bigValue}>{kcal(tdee.value)} <small>{T.tdee.unit}</small></strong>
          </header>
          <p className={styles.classLine}>{T.tdee.activityLine(tdee.activity.label, tdee.activity.factor)}</p>
          <div
            className={styles.tdeeBar}
            role="img"
            aria-label={`${T.tdee.bmrPart} ${kcal(bmr)} kcal plus ${T.tdee.activityPart.toLowerCase()} ${kcal(tdee.activityKcal)} kcal equals ${kcal(tdee.value)} ${T.tdee.unit}.`}
          >
            <span className={styles.tdeeBmr} style={{ width: `${(bmr / tdee.value) * 100}%` }}><b>{kcal(bmr)}</b></span>
            <span className={styles.tdeeActivity} style={{ width: `${(tdee.activityKcal / tdee.value) * 100}%` }}><b>+{kcal(tdee.activityKcal)}</b></span>
          </div>
          <ul className={styles.legend} aria-hidden="true">
            <li><i className={styles.tdeeBmr} /><span>{T.tdee.bmrPart}</span><small>{kcal(bmr)} kcal</small></li>
            <li><i className={styles.tdeeActivity} /><span>{T.tdee.activityPart}</span><small>{kcal(tdee.activityKcal)} kcal</small></li>
            <li className={styles.legendActive}><span>TDEE</span><small>{kcal(tdee.value)} {T.tdee.unit}</small></li>
          </ul>
          <p className={styles.explain}>{T.tdee.explain}</p>
          {pregnant ? <p className={styles.callout}>{T.bmr.pregnancy}</p> : null}
          <p className={styles.footnote}>{T.tdee.footnote}</p>
        </article>
      ) : (
        <article className={`${styles.card} ${styles.cardEmpty}`}>
          <h3>{T.tdee.title}</h3>
          <p>{T.tdee.addText}</p>
          <button type="button" className={styles.linkButton} onClick={onChooseActivity}>
            {T.tdee.add} <ArrowRight size={14} aria-hidden="true" />
          </button>
        </article>
      )}
    </>
  );
}
