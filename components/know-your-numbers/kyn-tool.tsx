"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, Printer, Ruler, RotateCcw } from "lucide-react";
import { calculateKyn, type KynField, type KynInput, type KynResult, type Sex } from "@/lib/know-your-numbers/calculate";
import { KYN_CONFIG } from "@/lib/know-your-numbers/thresholds";
import { buildSummary, KYN_COPY as T, type GuideId } from "@/lib/know-your-numbers/copy.en";
import { GuideToggle } from "./measurement-guide";
import { SaveResultsCard } from "./saved-results";
import { EnergyCards } from "./energy-cards";
import { RangeScale } from "./range-scale";
import styles from "./kyn.module.css";

export const KYN_STORAGE_KEY = "obenext.know-your-numbers.v1";

type NumericField = Exclude<KynField, "sex">;
type FormState = Record<NumericField, string> & { sex: "" | Sex; pregnant: "" | "yes" | "no"; activity: string };

const EMPTY: FormState = { age: "", sex: "", heightCm: "", weightKg: "", goalKg: "", waistCm: "", hipCm: "", neckCm: "", pregnant: "", activity: "" };
const REQUIRED: NumericField[] = ["age", "heightCm", "weightKg"];
const OPTIONAL: NumericField[] = ["waistCm", "hipCm", "neckCm", "goalKg"];
const GUIDE_FOR: Partial<Record<NumericField, GuideId>> = { heightCm: "height", weightKg: "weight", waistCm: "waist", hipCm: "hip", neckCm: "neck" };

const num = (value: string) => {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};
const f1 = (v: number) => v.toFixed(1);
const f2 = (v: number) => v.toFixed(2);
const fInt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));

function toInput(form: FormState): KynInput {
  return {
    age: num(form.age),
    sex: form.sex || undefined,
    heightCm: num(form.heightCm),
    weightKg: num(form.weightKg),
    goalKg: num(form.goalKg),
    waistCm: num(form.waistCm),
    hipCm: num(form.hipCm),
    neckCm: num(form.neckCm),
    pregnant: form.sex === "female" && form.pregnant === "yes",
    activity: form.activity || undefined,
  };
}

export function KynTool({ variant = "panel" }: { variant?: "panel" | "page" }) {
  const [form, setForm] = useState<FormState>(EMPTY);
  const [loaded, setLoaded] = useState(false);
  const [openGuide, setOpenGuide] = useState<GuideId | null>(null);
  const inputs = useRef<Partial<Record<NumericField, HTMLInputElement | null>>>({});
  const activityRef = useRef<HTMLSelectElement | null>(null);

  useEffect(() => {
    try {
      const saved = window.sessionStorage.getItem(KYN_STORAGE_KEY);
      if (saved) setForm({ ...EMPTY, ...JSON.parse(saved) });
    } catch {
      /* storage unavailable: start empty */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.sessionStorage.setItem(KYN_STORAGE_KEY, JSON.stringify(form));
    } catch {
      /* ignore */
    }
  }, [form, loaded]);

  const input = useMemo(() => toInput(form), [form]);
  const result = useMemo(() => calculateKyn(input, KYN_CONFIG), [input]);
  const set = (field: keyof FormState, value: string) => setForm((prev) => ({ ...prev, [field]: value }));

  const focusField = (field: NumericField) => {
    const guide = GUIDE_FOR[field];
    if (guide) setOpenGuide(guide);
    const el = inputs.current[field];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }
  };

  const focusActivity = () => {
    const el = activityRef.current;
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.focus({ preventScroll: true });
    }
  };

  const warningFor = (field: KynField) => result.warnings.filter((w) => w.field === field);

  const field = (name: NumericField) => {
    const meta = T.fields[name];
    const guide = GUIDE_FOR[name];
    const id = `kyn-${variant}-${name}`;
    return (
      <div className={styles.field} key={name}>
        <label htmlFor={id}>
          {meta.label} <span>({meta.unit})</span>
        </label>
        <div className={styles.inputWrap}>
          <input
            id={id}
            ref={(el) => { inputs.current[name] = el; }}
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0"
            value={form[name]}
            onChange={(e) => set(name, e.target.value)}
            aria-describedby={warningFor(name).length ? `${id}-warn` : undefined}
          />
          <span aria-hidden="true">{meta.unit}</span>
        </div>
        {warningFor(name).map((w, i) => (
          <p key={i} id={`${id}-warn`} className={styles.softWarning}>
            <AlertTriangle size={14} aria-hidden="true" /> {T.warning(w, meta.label)}
          </p>
        ))}
        {guide ? (
          <GuideToggle
            id={guide}
            sex={form.sex || "female"}
            open={openGuide === guide}
            onOpenChange={(open) => setOpenGuide((cur) => (open ? guide : cur === guide ? null : cur))}
            returnFocusTo={() => inputs.current[name]}
          />
        ) : null}
      </div>
    );
  };

  return (
    <div className={`${styles.tool} ${variant === "page" ? styles.toolPage : ""}`}>
      <form className={styles.form} onSubmit={(e) => e.preventDefault()} aria-label={T.title}>
        <fieldset>
          <legend>{T.required}</legend>
          <div className={styles.grid}>
            {field("age")}
            <div className={styles.field}>
              <span className={styles.labelLike} id={`kyn-${variant}-sex-label`}>{T.fields.sex.label}</span>
              <div className={styles.segmented} role="radiogroup" aria-labelledby={`kyn-${variant}-sex-label`}>
                {(["male", "female"] as const).map((s) => (
                  <label key={s} className={form.sex === s ? styles.segActive : undefined}>
                    <input type="radio" name={`kyn-${variant}-sex`} value={s} checked={form.sex === s} onChange={() => set("sex", s)} />
                    {T.sexOptions[s]}
                  </label>
                ))}
              </div>
              <p className={styles.hint}>{T.genderNote}</p>
            </div>
            {REQUIRED.slice(1).map(field)}
          </div>
          {form.sex === "female" ? (
            <div className={styles.field}>
              <span className={styles.labelLike} id={`kyn-${variant}-preg-label`}>{T.pregnantQuestion}</span>
              <div className={styles.segmented} role="radiogroup" aria-labelledby={`kyn-${variant}-preg-label`}>
                {(["no", "yes"] as const).map((v) => (
                  <label key={v} className={form.pregnant === v ? styles.segActive : undefined}>
                    <input type="radio" name={`kyn-${variant}-preg`} value={v} checked={form.pregnant === v} onChange={() => set("pregnant", v)} />
                    {v === "yes" ? "Yes" : "No"}
                  </label>
                ))}
              </div>
            </div>
          ) : null}
        </fieldset>
        <fieldset>
          <legend>{T.optional}</legend>
          <div className={styles.grid}>{OPTIONAL.map(field)}</div>
          <div className={styles.field}>
            <label htmlFor={`kyn-${variant}-activity`}>{T.activity.label}</label>
            <select
              id={`kyn-${variant}-activity`}
              ref={activityRef}
              className={styles.select}
              value={form.activity}
              onChange={(e) => set("activity", e.target.value)}
            >
              <option value="">{T.activity.placeholder}</option>
              {KYN_CONFIG.energy.activityLevels.map((a) => (
                <option key={a.id} value={a.id}>{a.label} — {a.description} (× {a.factor})</option>
              ))}
            </select>
            <p className={styles.hint}>{T.activity.hint}</p>
          </div>
        </fieldset>
        <div className={styles.formActions}>
          <p className={styles.privacy}>{T.privacy}</p>
          <button type="button" className={styles.ghostButton} onClick={() => { setForm(EMPTY); setOpenGuide(null); }}>
            <RotateCcw size={14} aria-hidden="true" /> {T.clear}
          </button>
        </div>
      </form>

      <Results result={result} input={input} focusField={focusField} focusActivity={focusActivity} variant={variant} />
    </div>
  );
}

function AddPrompt({ title, label, field, focusField }: { title: string; label: string; field: NumericField; focusField: (f: NumericField) => void }) {
  return (
    <article className={`${styles.card} ${styles.cardEmpty}`}>
      <h3>{title}</h3>
      <p>{T.addPrompt}</p>
      <button type="button" className={styles.linkButton} onClick={() => focusField(field)}>
        {label} <ArrowRight size={14} aria-hidden="true" />
      </button>
    </article>
  );
}

function Status({ text, tone }: { text: string; tone: "ok" | "high" | "watch" | "low" | "severe" | null }) {
  if (!tone) return null;
  return <p className={`${styles.status} ${styles[`status_${tone}`]}`}><i aria-hidden="true" />{text}</p>;
}

function Results({ result, input, focusField, focusActivity, variant }: { result: KynResult; input: KynInput; focusField: (f: NumericField) => void; focusActivity: () => void; variant: "panel" | "page" }) {
  if (result.state === "incomplete") {
    return <section className={styles.results} aria-live="polite"><p className={styles.placeholder}>{T.incomplete}</p><Disclaimer /></section>;
  }
  if (result.state === "underMinimumAge") {
    return <section className={styles.results} aria-live="polite"><div className={styles.summary}><p>{T.underMinimumAge}</p></div><Disclaimer /></section>;
  }
  if (result.state === "child") {
    return (
      <section className={styles.results} aria-live="polite">
        <div className={styles.summary}><p>{T.childBmi(result.bmi)}</p><p>{T.child}</p><p>{T.bmr.under18}</p></div>
        <Disclaimer />
      </section>
    );
  }

  const { bmi, waist, whr, whtr, neck, goal, sex, suppressed } = result;
  const sexWord = T.sexWord[sex];
  const summary = buildSummary(result);

  return (
    <section className={styles.results} aria-labelledby={`kyn-${variant}-results`}>
      <div className={`${styles.summary} ${suppressed ? styles.summaryWarn : ""}`} aria-live="polite">
        <h3 id={`kyn-${variant}-results`}>{T.summaryTitle}</h3>
        {summary.map((line) => <p key={line}>{line}</p>)}
        <Link className={styles.cta} href="/initial-consultation">{T.nextStepCta} <ArrowRight size={15} aria-hidden="true" /></Link>
        <p className={styles.nextStep}>{T.nextStep}</p>
      </div>

      <article className={styles.card}>
        <header>
          <h3>{T.bmi.title}</h3>
          <strong className={styles.bigValue}>{f1(bmi.value)} <small>{T.bmi.unit}</small></strong>
        </header>
        {bmi.regular.band && bmi.asianIndian.band ? (
          <p className={styles.classLine}>{T.bmi.classLine(bmi.regular.band.label, bmi.asianIndian.band.label)}</p>
        ) : null}
        <RangeScale title={KYN_CONFIG.bmi.regular.label} gauge={bmi.regular} markers={bmi.markers} format={f1} unit={T.bmi.unit} />
        <RangeScale title={KYN_CONFIG.bmi.asianIndian.label} gauge={bmi.asianIndian} markers={bmi.markers} format={f1} unit={T.bmi.unit} />
        {bmi.differs && bmi.regular.band && bmi.asianIndian.band ? (
          <p className={styles.callout}>{T.bmi.differs(bmi.regular.band.label, bmi.asianIndian.band.label)}</p>
        ) : null}
        <p className={styles.explain}>{T.bmi.limitation}</p>
      </article>

      <EnergyCards energy={result.energy} pregnant={suppressed} onChooseActivity={focusActivity} />

      {waist ? (
        <article className={styles.card}>
          <header><h3>{T.waist.title}</h3><strong className={styles.bigValue}>{f1(waist.value)} <small>cm</small></strong></header>
          <Status text={waist.atOrAbove ? T.waist.above : T.waist.below} tone={waist.gauge.band ? (waist.atOrAbove ? "high" : "ok") : null} />
          <RangeScale gauge={waist.gauge} format={fInt} unit="cm" />
          <p className={styles.cutoff}>{T.waist.cutoffLine(waist.cutoff, sexWord)}</p>
          <p className={styles.explain}>{T.waist.explain}</p>
        </article>
      ) : <AddPrompt title={T.waist.title} label={T.waist.add} field="waistCm" focusField={focusField} />}

      {whr ? (
        <article className={styles.card}>
          <header><h3>{T.whr.title}</h3><strong className={styles.bigValue}>{f2(whr.value)}</strong></header>
          <Status text={whr.atOrAbove ? T.whr.above : T.whr.below} tone={whr.gauge.band ? (whr.atOrAbove ? "high" : "ok") : null} />
          <RangeScale gauge={whr.gauge} format={f2} />
          <p className={styles.cutoff}>{T.whr.cutoffLine(whr.cutoff, sexWord)}</p>
          <p className={styles.explain}>{T.whr.explain}</p>
        </article>
      ) : <AddPrompt title={T.whr.title} label={T.whr.add} field={waist ? "hipCm" : "waistCm"} focusField={focusField} />}

      {whtr ? (
        <article className={styles.card}>
          <header><h3>{T.whtr.title}</h3><strong className={styles.bigValue}>{f2(whtr.value)}</strong></header>
          <Status text={whtr.gauge.band?.label ?? ""} tone={whtr.gauge.band?.tone ?? null} />
          <RangeScale gauge={whtr.gauge} markers={whtr.markers} format={f2} />
          <p className={styles.explain}>{T.whtr.explain}</p>
        </article>
      ) : <AddPrompt title={T.whtr.title} label={T.whtr.add} field="waistCm" focusField={focusField} />}

      {neck ? (
        <article className={styles.card}>
          <header><h3>{T.neck.title}</h3><strong className={styles.bigValue}>{f1(neck.value)} <small>cm</small></strong></header>
          <Status text={neck.atOrAbove ? T.neck.above : T.neck.below} tone={neck.gauge.band ? (neck.atOrAbove ? "high" : "ok") : null} />
          <RangeScale gauge={neck.gauge} format={fInt} unit="cm" />
          <p className={styles.cutoff}>{T.neck.cutoffLine(neck.cutoff, sexWord)}</p>
          <p className={styles.explain}>{T.neck.explain}</p>
        </article>
      ) : <AddPrompt title={T.neck.title} label={T.neck.add} field="neckCm" focusField={focusField} />}

      {goal ? <GoalCardView goal={goal} suppressed={suppressed} /> : <AddPrompt title={T.goal.title} label={T.goal.add} field="goalKg" focusField={focusField} />}

      <SaveResultsCard input={input} variant={variant} />
      <a className={styles.guidePageLink} href="/measurement-guide"><Ruler size={14} aria-hidden="true" /> {T.guidePageLink}</a>
      {variant === "page" ? (
        <button type="button" className={styles.printButton} onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" /> {T.print}
        </button>
      ) : null}
      <Disclaimer />
    </section>
  );
}

function GoalCardView({ goal, suppressed }: { goal: NonNullable<Extract<KynResult, { state: "ready" }>["goal"]>; suppressed: boolean }) {
  const lo = Math.min(goal.currentKg, goal.goalKg, goal.healthyAsianIndianKg.min) - 5;
  const hi = Math.max(goal.currentKg, goal.goalKg, goal.healthyRegularKg.max) + 5;
  const pct = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const a = pct(goal.currentKg);
  const b = pct(goal.goalKg);
  return (
    <article className={styles.card}>
      <header><h3>{T.goal.title}</h3><strong className={styles.bigValue}>{f1(goal.goalKg)} <small>kg</small></strong></header>
      <p className={styles.classLine}>
        {goal.direction === "none" ? T.goal.none : goal.direction === "gain" ? T.goal.gain(goal.differenceKg, goal.percentChange) : T.goal.loss(goal.differenceKg, goal.percentChange)}
      </p>
      <div className={styles.goalTrack} role="img" aria-label={`Current ${f1(goal.currentKg)} kg, goal ${f1(goal.goalKg)} kg, healthy range for your height ${f1(goal.healthyAsianIndianKg.min)} to ${f1(goal.healthyAsianIndianKg.max)} kg.`}>
        <span className={styles.goalHealthy} style={{ left: `${pct(goal.healthyAsianIndianKg.min)}%`, width: `${pct(goal.healthyAsianIndianKg.max) - pct(goal.healthyAsianIndianKg.min)}%` }} />
        <span className={styles.goalProgress} style={{ left: `${Math.min(a, b)}%`, width: `${Math.abs(b - a)}%` }} />
        <span className={styles.goalDot} style={{ left: `${a}%` }}><b>{T.goal.current}<br />{f1(goal.currentKg)} kg</b></span>
        <span className={`${styles.goalDot} ${styles.goalDotTarget}`} style={{ left: `${b}%` }}><b>{T.goal.target}<br />{f1(goal.goalKg)} kg</b></span>
      </div>
      <p className={styles.goalLegend}><i aria-hidden="true" /> Healthy range for your height (Asian Indian)</p>
      {!suppressed ? <p>{T.goal.goalBmi(goal.goalBmi, goal.goalRegular.label, goal.goalAsianIndian.label)}</p> : null}
      {goal.goalUnderweight ? <p className={styles.callout}>{T.goal.underweight}</p> : null}
      {goal.firstMilestoneKg !== null ? <p className={styles.callout}>{T.goal.milestone(goal.firstMilestoneKg)}</p> : null}
      <p className={styles.explain}>{T.goal.healthyAsian(goal.healthyAsianIndianKg.min, goal.healthyAsianIndianKg.max)}</p>
      <p className={styles.explain}>{T.goal.healthyRegular(goal.healthyRegularKg.min, goal.healthyRegularKg.max)}</p>
    </article>
  );
}

function Disclaimer() {
  return (
    <footer className={styles.disclaimer}>
      <p>{T.disclaimer}</p>
      <p>{T.disclaimerExtra}</p>
      <p className={styles.sources}>{T.sources} Thresholds version {KYN_CONFIG.version}.</p>
    </footer>
  );
}
