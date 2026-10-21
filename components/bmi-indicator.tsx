import { Info, ShieldCheck } from "lucide-react";
import { BMI_STANDARD, getBmiResult } from "@/lib/bmi";

export function BmiIndicator({ age, height, weight }: { age: string; height: string; weight: string }) {
  const result = getBmiResult(age, height, weight);

  if (result.state === "empty") {
    return <div className="bmi-panel bmi-panel-empty" aria-live="polite">
      <span className="bmi-panel-icon"><Info size={19}/></span>
      <div><b>Your BMI estimate will appear here</b><p>Enter your age, height and weight to see a general adult screening reference.</p></div>
    </div>;
  }

  if (result.state === "minor") {
    return <div className="bmi-panel bmi-panel-note" aria-live="polite">
      <span className="bmi-panel-icon"><ShieldCheck size={19}/></span>
      <div><b>A clinician should interpret growth measurements for people under 18</b><p>Adult BMI categories are not shown because age-specific assessment is required.</p></div>
    </div>;
  }

  if (result.state === "invalid") {
    return <div className="bmi-panel bmi-panel-invalid" role="status">
      <span className="bmi-panel-icon"><Info size={19}/></span>
      <div><b>Check your measurements</b><p>{result.message}</p></div>
    </div>;
  }

  return <section className="bmi-panel bmi-panel-result" aria-labelledby="bmi-result-title" aria-live="polite">
    <div className="bmi-result-copy">
      <div>
        <p className="bmi-kicker" id="bmi-result-title">Your estimated BMI</p>
        <strong>{result.display}</strong>
      </div>
      <span className={`bmi-status bmi-status-${result.category}`}>{result.categoryLabel}</span>
    </div>
    <div className="bmi-scale-wrap">
      <div className="bmi-scale" aria-label={`BMI ${result.display}, ${result.categoryLabel}`}>
        <span className="bmi-segment bmi-underweight" />
        <span className="bmi-segment bmi-healthy" />
        <span className="bmi-segment bmi-overweight" />
        <span className="bmi-segment bmi-obesity" />
        <i className="bmi-marker" style={{ left: `${result.markerPercent}%` }} aria-hidden="true" />
      </div>
      <div className="bmi-scale-labels" aria-hidden="true">
        <span>Underweight</span><span>Healthy</span><span>Overweight</span><span>Obesity</span>
      </div>
    </div>
    <p className="bmi-context">BMI is a general screening measure, not a diagnosis or eligibility decision. Your clinician considers your wider health context.</p>
    {result.isOutsideScale && <p className="bmi-outside-note">The marker is shown at the nearest end of this visual scale.</p>}
    <small className="bmi-standard">Reference: {BMI_STANDARD.label}, configuration {BMI_STANDARD.id}</small>
  </section>;
}
