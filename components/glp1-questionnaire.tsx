"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { Wordmark } from "@/components/header";
import { RangeScale } from "@/components/know-your-numbers/range-scale";
import { calculateWaistToHeight, classifyBmi, gauge, round } from "@/lib/know-your-numbers/calculate";
import { KYN_CONFIG } from "@/lib/know-your-numbers/thresholds";
import {
  ABOUT_YOU,
  DIRECT_CONSULTATION,
  GLP1_REVIEW_SERVICE,
  HEALTH_BACKGROUND,
  HEALTH_CONFIRMATION,
  LIFESTYLE,
  MEDICAL_HISTORY,
  MEDICATION_HISTORY,
  VISIT_AND_GOALS,
  WEIGHT_MANAGEMENT_HISTORY,
  calculateQuestionnaireBmi,
  isQuestionVisible,
  questionnaireHeightCm,
  selectedAnswers,
  type Question,
  type QuestionGroup,
  type QuestionnaireAnswers,
} from "@/lib/glp1-questionnaire";
import styles from "./glp1-questionnaire.module.css";

const steps = [
  { id: "about", title: "Tell Us About Yourself", groups: ABOUT_YOU },
  { id: "goals", title: "Visit Preferences", groups: VISIT_AND_GOALS },
  { id: "methods", title: "Weight Management History", groups: WEIGHT_MANAGEMENT_HISTORY },
  { id: "service", title: "Choose a Consultation", groups: undefined },
  { id: "payment", title: "Payment Preview", groups: undefined },
  { id: "history", title: "GLP-1 Expert Review", groups: MEDICAL_HISTORY },
  { id: "background", title: "Health History", groups: HEALTH_BACKGROUND },
  { id: "lifestyle", title: "Habits & Lifestyle", groups: LIFESTYLE },
  { id: "confirmation", title: "Final Health Confirmation", groups: HEALTH_CONFIRMATION },
  { id: "medications", title: "Medication History", groups: MEDICATION_HISTORY },
  { id: "review", title: "Review Your Answers", groups: undefined },
] as const;

const bookingServices = {
  pharmacist: GLP1_REVIEW_SERVICE,
  doctor: DIRECT_CONSULTATION,
};

type BookingService = keyof typeof bookingServices;

const generalConsents = [
  "I understand that medical treatment decisions require an appropriately qualified doctor.",
  "I confirm that the demonstration answers are accurate for this fictional walkthrough.",
  "I understand that real patient use requires a privacy notice and consent process.",
];

const [underweight, normal, overweight, obesity] = KYN_CONFIG.bmi.regular.bands;
const whoBands = [underweight, normal, overweight, { ...obesity, label: "Obesity", max: Infinity }];
const formatBmi = (value: number) => value.toFixed(KYN_CONFIG.precision.bmi);
const formatRatio = (value: number) => value.toFixed(KYN_CONFIG.precision.ratio);

function canShowAdultRanges(answers: QuestionnaireAnswers) {
  const age = Number(selectedAnswers(answers, "age")[0]);
  const gender = selectedAnswers(answers, "gender")[0];
  const pregnancyScreen = gender === "Female"
    ? selectedAnswers(answers, "pregnancy-screen")[0]
    : "No";
  return Boolean(gender) && Number.isInteger(age) && age >= KYN_CONFIG.age.adult && pregnancyScreen === "No";
}

function QuestionnaireBmi({ value, showComparison }: { value: number; showComparison: boolean }) {
  const bmi = round(value, KYN_CONFIG.precision.bmi);
  const { scale, regular, asianIndian } = KYN_CONFIG.bmi;
  const [, , indianOverweight, indianObesity] = asianIndian.bands;

  return <div className={styles.measurementResult}>
    <span>Your BMI</span><strong aria-live="polite">{formatBmi(bmi)} kg/m²</strong>
    {showComparison ? <div className={styles.measurementScale}>
      <RangeScale title={regular.label} gauge={gauge(bmi, scale, whoBands)} format={formatBmi} />
      <p className={styles.bmiReference}>
        <b>{asianIndian.label} category · {classifyBmi(bmi, asianIndian).label}</b>
        <span>Overweight from {indianOverweight.min} kg/m². Obesity from {indianObesity.min} kg/m².</span>
      </p>
    </div> : null}
    <p className={styles.measurementNote}>BMI is only a guide. Your doctor will assess you fully.</p>
  </div>;
}

function QuestionnaireWaistToHeight({ height, waist, bmi, showAdultRanges }: {
  height: string;
  waist?: string;
  bmi: number | null;
  showAdultRanges: boolean;
}) {
  const heightCm = questionnaireHeightCm(height);
  const waistCm = Number(waist);
  if (heightCm === null || !Number.isFinite(waistCm) || waistCm < 1) return null;

  const { adultBmiLimit } = KYN_CONFIG.whtr;
  const showRisk = showAdultRanges && bmi !== null && round(bmi, KYN_CONFIG.precision.bmi) < adultBmiLimit;
  const ratio = calculateWaistToHeight(waistCm, heightCm, KYN_CONFIG, !showRisk);

  return <div className={styles.measurementResult}>
    <span>Waist-to-height ratio</span><strong aria-live="polite">{formatRatio(ratio.value)}</strong>
    <div className={styles.measurementScale}>
      <RangeScale gauge={ratio.gauge} markers={ratio.markers} format={formatRatio} />
    </div>
    {showAdultRanges && <p className={styles.measurementNote}>Risk categories on this scale apply to adults with a BMI below {adultBmiLimit}.</p>}
  </div>;
}

function questionError(question: Question, answers: QuestionnaireAnswers) {
  const values = selectedAnswers(answers, question.id);
  const value = values[0]?.trim();
  if (question.kind === "number") {
    if (!value) return question.required ? "Enter an answer." : "";
    const number = Number(value);
    if (!Number.isFinite(number) || number < question.min || (question.max !== undefined && number > question.max)
        || (question.integer && !Number.isInteger(number))) {
      const range = question.max === undefined ? question.min + " or more" : question.min + " to " + question.max;
      return "Enter " + (question.integer ? "a whole number" : "a number") + " from " + range + " " + question.unit + ".";
    }
  } else if (question.kind === "text" && !value) {
    return "Enter the requested details.";
  } else if (question.kind !== "text" && question.required && !values.length) {
    return question.id === "no-conditions" ? "Confirm if none of the listed conditions apply." : "Choose an answer.";
  }
  return "";
}

function firstError(groups: QuestionGroup[] | undefined, answers: QuestionnaireAnswers) {
  for (const group of groups ?? []) {
    for (const question of group.questions) {
      if (!isQuestionVisible(question, answers)) continue;
      const message = questionError(question, answers);
      if (message) return { id: question.id, message };
    }
  }
  return null;
}

function QuestionField({ question, answers, onChange, error }: {
  question: Question;
  answers: QuestionnaireAnswers;
  onChange: (id: string, value: string | string[]) => void;
  error?: string;
}) {
  const values = selectedAnswers(answers, question.id);
  const hintId = question.hint ? question.id + "-hint" : undefined;
  const errorId = error ? question.id + "-error" : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;
  const hint = question.hint && <small id={hintId}>{question.hint}</small>;
  const feedback = error && <p className={styles.error} id={errorId} role="alert">{error}</p>;

  if (question.kind === "number" || question.kind === "text") {
    const value = values[0] ?? "";
    const filledClass = value.trim() ? styles.selected : undefined;
    return <div className={styles.field} id={"question-" + question.id}>
      <label htmlFor={question.id}>
        {question.label}{question.kind === "number" && <span className={styles.unit}> ({question.unit})</span>}
      </label>
      {hint}
      {question.kind === "number"
        ? <input id={question.id} className={filledClass} type="number" inputMode={question.integer ? "numeric" : "decimal"}
            min={question.min} max={question.max} step={question.integer ? 1 : "any"}
            required={question.required} aria-invalid={!!error} aria-describedby={describedBy}
            value={value} onChange={event => onChange(question.id, event.target.value)} />
        : <textarea id={question.id} className={filledClass} required aria-invalid={!!error} aria-describedby={describedBy}
            value={value} onChange={event => onChange(question.id, event.target.value)} />}
      {feedback}
    </div>;
  }

  return <fieldset className={styles.questionField} id={"question-" + question.id} aria-describedby={describedBy}>
    <legend>{question.label}</legend>
    {hint}
    <div className={styles.choiceList}>
      {question.options.map(option => {
        const checked = values.includes(option);
        return <label className={[styles.answerCard, checked ? styles.selected : ""].join(" ")} key={option}>
          <input type={question.kind === "single" ? "radio" : "checkbox"} name={question.id}
            checked={checked} value={option} required={question.kind === "single" && question.required} aria-invalid={!!error} aria-describedby={errorId}
            onChange={() => {
              if (question.kind === "single") {
                onChange(question.id, option);
              } else if (checked) {
                onChange(question.id, values.filter(value => value !== option));
              } else {
                onChange(question.id, option === question.exclusive ? [option] : [...values.filter(value => value !== question.exclusive), option]);
              }
            }} />
          <span>{option}</span>
        </label>;
      })}
    </div>
    {feedback}
  </fieldset>;
}

function ServiceCard({ service, children }: {
  service: { name: string; includes: string[]; excludes: string[]; price?: number };
  children?: React.ReactNode;
}) {
  return <section className={styles.pricingSummary}>
    <div><h2>{service.name}</h2>{service.price && <strong>₹{service.price}</strong>}</div>
    <div className={styles.inclusionGrid}>
      <div><h3>Includes</h3><ul>{service.includes.map(item => <li key={item}>{item}</li>)}</ul></div>
      <div><h3>Does not include</h3><ul>{service.excludes.map(item => <li key={item}>{item}</li>)}</ul></div>
    </div>
    {children && <div className={styles.actions}>{children}</div>}
  </section>;
}

export function Glp1Questionnaire() {
  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [stepIndex, setStepIndex] = useState(0);
  const [bookingService, setBookingService] = useState<BookingService | null>(null);
  const [editBaseline, setEditBaseline] = useState<QuestionnaireAnswers | null>(null);
  const [confirmations, setConfirmations] = useState<string[]>([]);
  const [error, setError] = useState<{ id: string; message: string } | null>(null);
  const [bookingNotice, setBookingNotice] = useState(false);
  const topRef = useRef<HTMLElement>(null);
  const step = steps[stepIndex];
  const booking = bookingService ? bookingServices[bookingService] : null;
  const stepTitle = (item: typeof step) =>
    item.id === "history" && bookingService === "doctor" ? "Medical History" : item.title;
  const consents = [
    bookingService === "doctor"
      ? "I understand I selected an initial consultation with a doctor."
      : "I understand this is a limited clinical pharmacist information and preparation service.",
    ...generalConsents,
  ];
  const reviewIndex = steps.length - 1;
  const progress = Math.round(((stepIndex + 1) / steps.length) * 100);
  const height = selectedAnswers(answers, "height")[0] ?? "";
  const bmi = calculateQuestionnaireBmi(height, selectedAnswers(answers, "current-weight")[0] ?? "");
  const showAdultRanges = canShowAdultRanges(answers);

  useEffect(() => {
    topRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }, [stepIndex]);

  useEffect(() => {
    if (!error) return;
    const field = document.getElementById("question-" + error.id)?.querySelector<HTMLElement>("input, textarea");
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  }, [error]);

  function update(id: string, value: string | string[]) {
    setAnswers(current => ({ ...current, [id]: value }));
    setError(null);
  }

  function chooseService(service: BookingService) {
    if (bookingService !== service) setConfirmations([]);
    setBookingService(service);
    setBookingNotice(false);
    setStepIndex(index => index + 1);
  }

  function back() {
    setError(null);
    setBookingNotice(false);
    if (editBaseline) {
      setAnswers(editBaseline);
      setEditBaseline(null);
      setStepIndex(reviewIndex);
    } else {
      setStepIndex(index => Math.max(0, index - 1));
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (step.id === "review") {
      for (const [index, item] of steps.entries()) {
        const invalid = firstError(item.groups, answers);
        if (invalid) {
          setEditBaseline(answers);
          setStepIndex(index);
          setError(invalid);
          return;
        }
      }
      if (confirmations.length !== consents.length) {
        setError({ id: "consents", message: "Please review and confirm each statement." });
        return;
      }
      setError(null);
      setBookingNotice(true);
      return;
    }

    const invalid = firstError(step.groups, answers);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError(null);
    setBookingNotice(false);
    setStepIndex(editBaseline ? reviewIndex : stepIndex + 1);
    setEditBaseline(null);
  }

  return <div className={styles.page}>
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <button type="button" className={styles.headerBack} onClick={back} disabled={stepIndex === 0 && !editBaseline}>
          <ArrowLeft size={19} /><span>{editBaseline ? "Cancel editing" : "Back"}</span>
        </button>
        <Wordmark className={styles.wordmark} />
        <Link href="/" className={styles.exit}>Exit</Link>
      </div>
      <div className={styles.progressArea} aria-label={"Questionnaire progress: " + progress + "%"}>
        <progress className={styles.progressBar} value={stepIndex + 1} max={steps.length} aria-label="Questionnaire progress" />
        <p><span>{step.id === "goals" ? `Step ${stepIndex + 1} of ${steps.length}` : stepTitle(step)}</span><span>{progress}% complete</span></p>
      </div>
    </header>

    <div className={styles.main}>
      <div className={styles.demoNotice}><LockKeyhole size={17} aria-hidden="true" /><span><b>Demonstration.</b> Use fictional details only.</span></div>
      <section className={styles.question} ref={topRef} tabIndex={-1} key={step.id} aria-labelledby="review-step-title">
        <div className={step.id === "goals" ? "sr-only" : styles.questionHeading}>
          <h1 id="review-step-title">{stepTitle(step)}</h1>
          {step.id === "history" && <p>Please answer accurately. These questions help the clinical team understand your medical history. Select all options that apply.</p>}
          {step.id === "background" && <p>Select all conditions that apply to you.</p>}
          {step.id === "lifestyle" && <p>Please indicate your current habits and lifestyle.</p>}
          {step.id === "medications" && <p>Please tell us about your current and previous medications and any medication allergies.</p>}
          {step.id === "review" && <p>Check your answers and confirmations to finish the preview.</p>}
        </div>

        {step.id === "service" ? <>
          <ServiceCard service={GLP1_REVIEW_SERVICE}>
            <button type="button" className={styles.secondaryButton} onClick={() => chooseService("pharmacist")}>Book Clinical Pharmacist Review <ArrowRight size={18} /></button>
          </ServiceCard>
          <ServiceCard service={DIRECT_CONSULTATION}>
            <button type="button" className={styles.secondaryButton} onClick={() => chooseService("doctor")}>Book Doctor Consultation <ArrowRight size={18} /></button>
          </ServiceCard>
        </> : step.id === "payment" ? booking && <>
          <section className={styles.pricingSummary} aria-label="Selected consultation">
            <div><h2>{booking.name}</h2><strong>₹{booking.price}</strong></div>
            <p className={styles.paymentNotice}>This is a payment preview. You won’t be charged or asked for payment details.</p>
          </section>
          <div className={styles.actions}>
            <button type="button" className={styles.primaryButton} onClick={() => setStepIndex(index => index + 1)}>
              Simulate Payment and Continue <ArrowRight size={18} />
            </button>
          </div>
        </> : <form noValidate onSubmit={submit}>
          {(step.groups ?? []).map((group, index) => <div
            className={step.id === "about" && index === 0 ? `${styles.surveyGroup} ${styles.baseline}` : styles.surveyGroup}
            key={group.title ?? index}
          >
            {group.title && <h2>{group.title}</h2>}
            {group.questions.filter(question => isQuestionVisible(question, answers)).map(question =>
              <Fragment key={question.id}>
                <QuestionField question={question} answers={answers} onChange={update} error={error?.id === question.id ? error.message : undefined} />
                {question.id === "current-weight" && bmi !== null && <QuestionnaireBmi value={bmi} showComparison={showAdultRanges} />}
                {question.id === "waist" && <QuestionnaireWaistToHeight height={height} waist={selectedAnswers(answers, "waist")[0]} bmi={bmi} showAdultRanges={showAdultRanges} />}
              </Fragment>
            )}
          </div>)}

          {(step.id === "about" || step.id === "medications") && <p className={styles.privacy}><b>Privacy</b> This questionnaire keeps answers in your browser for the preview.</p>}

          {step.id === "review" && <>
            <div className={styles.reviewList}>
              {steps.map((item, index) => item.groups && <div className={styles.reviewSection} key={item.id}>
                <details><summary>{stepTitle(item)}</summary>
                  <dl className={styles.answerSummary}>{item.groups.flatMap(group => group.questions).filter(question => isQuestionVisible(question, answers)).map(question => {
                    const values = selectedAnswers(answers, question.id);
                    if (!values.length) return null;
                    return <div key={question.id}><dt>{question.label}</dt><dd>{values.join(", ")}{question.kind === "number" && " " + question.unit}</dd></div>;
                  })}</dl>
                </details>
                <button type="button" onClick={() => { setError(null); setEditBaseline(answers); setStepIndex(index); }}>
                  Edit<span className="sr-only"> {stepTitle(item)}</span>
                </button>
              </div>)}
            </div>
            {booking && <ServiceCard service={booking} />}
            <fieldset className={styles.consent} id="question-consents">
              <legend>Review each confirmation</legend>
              {consents.map(text => <label className={styles.consentRow} key={text}>
                <input type="checkbox" checked={confirmations.includes(text)} onChange={event => {
                  const checked = event.target.checked;
                  setConfirmations(values => checked ? [...values, text] : values.filter(value => value !== text));
                  setError(null);
                  setBookingNotice(false);
                }} /><span>{text}</span>
              </label>)}
              {error?.id === "consents" && <p className={styles.error} role="alert">{error.message}</p>}
            </fieldset>
            {bookingNotice && <div className={styles.demoNotice} role="status"><LockKeyhole size={17} aria-hidden="true" /><span>Preview complete. No payment was collected and no appointment was booked.</span></div>}
          </>}

          <div className={styles.actions}>
            <button type="submit" className={styles.primaryButton}>
              {step.id === "review" ? "Finish Preview" : editBaseline ? "Save and return to review" : "Continue"} <ArrowRight size={18} />
            </button>
          </div>
        </form>}
      </section>
    </div>
  </div>;
}
