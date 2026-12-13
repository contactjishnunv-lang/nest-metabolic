import type { Gauge } from "@/lib/know-your-numbers/calculate";
import styles from "./kyn.module.css";

type Props = {
  title?: string;
  gauge: Gauge;
  markers?: readonly number[];
  format: (value: number) => string;
  unit?: string;
  /** Hide the "You" pointer (used when two scales share one pointer). */
  showPointer?: boolean;
};

const clip = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function rangeText(min: number, max: number, format: (v: number) => string, unit: string) {
  const u = unit ? ` ${unit}` : "";
  if (!Number.isFinite(min)) return `below ${format(max)}${u}`;
  if (!Number.isFinite(max)) return `${format(min)}${u} or more`;
  const decimals = (format(1).split(".")[1] ?? "").length || 1;
  return `${format(min)}–${format(max - 10 ** -decimals)}${u}`;
}

export function RangeScale({ title, gauge, markers, format, unit = "", showPointer = true }: Props) {
  const { scale, bands, band, markerPercent, value } = gauge;
  const span = scale.max - scale.min;
  const suppressed = band === null;
  const pct = (v: number) => ((v - scale.min) / span) * 100;
  const ticks = markers ?? bands.map((b) => b.min).filter((m) => Number.isFinite(m) && m > scale.min && m < scale.max);
  const sr = `${title ? `${title}: ` : ""}your value ${format(value)}${unit ? ` ${unit}` : ""}${band ? `, ${band.label}` : ""}.`;

  return (
    <div className={`${styles.scale} ${suppressed ? styles.scaleMuted : ""}`}>
      {title ? <p className={styles.scaleTitle}>{title}</p> : null}
      <span className={styles.srOnly}>{sr}</span>
      <div className={styles.scaleTrackWrap} aria-hidden="true">
        {showPointer ? (
          <span className={styles.pointer} style={{ left: `${markerPercent}%` }}>
            <b>{format(value)}</b>
          </span>
        ) : null}
        <div className={styles.scaleTrack}>
          {bands.map((b) => {
            const left = clip(pct(b.min), 0, 100);
            const right = clip(pct(b.max), 0, 100);
            if (right <= left) return null;
            return (
              <span
                key={b.id}
                className={`${styles.band} ${styles[`tone_${b.tone}`]} ${band?.id === b.id ? styles.bandActive : ""}`}
                style={{ left: `${left}%`, width: `${right - left}%` }}
              />
            );
          })}
          {showPointer ? <span className={styles.pointerLine} style={{ left: `${markerPercent}%` }} /> : null}
        </div>
        <div className={styles.ticks}>
          {ticks.map((t) => (
            <span key={t} style={{ left: `${pct(t)}%` }}>{format(t)}</span>
          ))}
        </div>
      </div>
      <ul className={styles.legend}>
        {bands.map((b) => {
          if (pct(b.max) <= 0 || pct(b.min) >= 100) return null;
          const active = band?.id === b.id;
          return (
            <li key={b.id} className={active ? styles.legendActive : undefined}>
              <i className={styles[`tone_${b.tone}`]} aria-hidden="true" />
              <span>{b.label}</span>
              <small>{rangeText(b.min, b.max, format, unit)}</small>
              {active ? <em>You</em> : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
