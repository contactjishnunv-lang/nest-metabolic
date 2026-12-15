"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react";
import { Wordmark } from "@/components/header";
import {
  ABOUT_YOU,
  DIRECT_CONSULTATION,
  GLP1_REVIEW_SERVICE,
  HEALTH_BACKGROUND,
  HEALTH_CONFIRMATION,
  LIFESTYLE,
  MEDICAL_HISTORY,
  MEDICATION_HISTORY,
  calculateQuestionnaireBmi,
  isQuestionVisible,
  selectedAnswers,
  type Question,
  type QuestionGroup,
  type QuestionnaireAnswers,
} from "@/lib/glp1-questionnaire";
import styles from "./glp1-questionnaire.module.css";

const steps = [
  { id: "about", title: "Tell Us About Yourself", groups: ABOUT_YOU },
  { id: "service", title: "Choose Your Option", groups: undefined },
  { id: "history", title: "GLP-1 Expert Review", groups: MEDICAL_HISTORY },
  { id: "background", title: "Health History", groups: HEALTH_BACKGROUND },
  { id: "lifestyle", title: "Habits & Lifestyle", groups: LIFESTYLE },
  { id: "confirmation", title: "Final Health Confirmation", groups: HEALTH_CONFIRMATION },
  { id: "medications", title: "Medication History", groups: MEDICATION_HISTORY },
  { id: "review", title: "Review Your Answers", groups: undefined },
] as const;

const consents = [
  "I understand this is a limited clinical pharmacist information and preparation service.",
  "I understand that medical treatment decisions require an appropriately qualified doctor.",
  "I confirm that the demonstration answers are accurate for this fictional walkthrough.",
  "I understand that real patient use requires a privacy notice and consent process.",
];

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
    return <div className={styles.field} id={"question-" + question.id}>
      <label htmlFor={question.id}>
        {question.label}{question.kind === "number" && <span className={styles.unit}> ({question.unit})</span>}
      </label>
      {hint}
      {question.kind === "number"
        ? <input id={question.id} type="number" inputMode={question.integer ? "numeric" : "decimal"}
            min={question.min} max={question.max} step={question.integer ? 1 : "any"}
            required={question.required} aria-invalid={!!error} aria-describedby={describedBy}
            value={values[0] ?? ""} onChange={event => onChange(question.id, event.target.value)} />
        : <textarea id={question.id} required aria-invalid={!!error} aria-describedby={describedBy}
            value={values[0] ?? ""} onChange={event => onChange(question.id, event.target.value)} />}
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
  const [editBaseline, setEditBaseline] = useState<QuestionnaireAnswers | null>(null);
  const [confirmations, setConfirmations] = useState<string[]>([]);
  const [error, setError] = useState<{ id: string; message: string } | null>(null);
  const [bookingNotice, setBookingNotice] = useState(false);
  const topRef = useRef<HTMLElement>(null);
  const step = steps[stepIndex];
  const reviewIndex = steps.length - 1;
  const progress = Math.round(((stepIndex + 1) / steps.length) * 100);
  const bmi = calculateQuestionnaireBmi(selectedAnswers(answers, "height")[0] ?? "", selectedAnswers(answers, "current-weight")[0] ?? "");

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
        <p><span>{step.title}</span><span>{progress}% complete</span></p>
      </div>
    </header>

    <div className={styles.main}>
      <div className={styles.demoNotice}><LockKeyhole size={17} aria-hidden="true" /><span><b>Demonstration.</b> Use fictional details only.</span></div>
      <section className={styles.question} ref={topRef} tabIndex={-1} key={step.id} aria-labelledby="review-step-title">
        <div className={styles.questionHeading}>
          <h1 id="review-step-title">{step.title}</h1>
          {step.id === "history" && <p>Please answer accurately. These questions help the clinical team understand your medical history. Select all options that apply.</p>}
          {step.id === "background" && <p>Select all conditions that apply to you.</p>}
          {step.id === "lifestyle" && <p>Please indicate your current habits and lifestyle.</p>}
          {step.id === "medications" && <p>Please tell us about your current and previous medications and any medication allergies.</p>}
          {step.id === "review" && <p>Check your answers before continuing to the booking preview.</p>}
        </div>

        {step.id === "service" ? <>
          <ServiceCard service={GLP1_REVIEW_SERVICE}>
            <button type="button" className={styles.secondaryButton} onClick={() => setStepIndex(stepIndex + 1)}>Continue to GLP-1 Expert Review <ArrowRight size={18} /></button>
          </ServiceCard>
          <ServiceCard service={DIRECT_CONSULTATION}>
            <Link href="/initial-consultation" className={styles.secondaryButton}>Continue to Direct Doctor Consultation <ArrowRight size={18} /></Link>
          </ServiceCard>
        </> : <form noValidate onSubmit={submit}>
          {(step.groups ?? []).map((group, index) => <div className={styles.surveyGroup} key={group.title ?? index}>
            {group.title && <h2>{group.title}</h2>}
            {group.questions.filter(question => isQuestionVisible(question, answers)).map(question =>
              <Fragment key={question.id}>
                <QuestionField question={question} answers={answers} onChange={update} error={error?.id === question.id ? error.message : undefined} />
                {question.id === "current-weight" && bmi !== null && <div className={styles.bmi} aria-live="polite">
                  <span>Your BMI</span><strong>{bmi.toFixed(1)} kg/m²</strong>
                  <p>BMI is only a guide. Your doctor will assess you fully.</p>
                </div>}
              </Fragment>
            )}
          </div>)}

          {(step.id === "about" || step.id === "medications") && <p className={styles.privacy}><b>Privacy</b> This questionnaire keeps answers in your browser for the preview.</p>}

          {step.id === "review" && <>
            <div className={styles.reviewList}>
              {steps.map((item, index) => item.groups && <div className={styles.reviewSection} key={item.id}>
                <details><summary>{item.title}</summary>
                  <dl className={styles.answerSummary}>{item.groups.flatMap(group => group.questions).filter(question => isQuestionVisible(question, answers)).map(question => {
                    const values = selectedAnswers(answers, question.id);
                    if (!values.length) return null;
                    return <div key={question.id}><dt>{question.label}</dt><dd>{values.join(", ")}{question.kind === "number" && " " + question.unit}</dd></div>;
                  })}</dl>
                </details>
                <button type="button" onClick={() => { setError(null); setEditBaseline(answers); setStepIndex(index); }}>
                  Edit<span className="sr-only"> {item.title}</span>
                </button>
              </div>)}
            </div>
            <ServiceCard service={GLP1_REVIEW_SERVICE} />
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
            {bookingNotice && <div className={styles.demoNotice} role="status"><LockKeyhole size={17} aria-hidden="true" /><span>This demonstration ends here. Live booking and payment are unavailable.</span></div>}
          </>}

          <div className={styles.actions}>
            <button type="submit" className={styles.primaryButton}>
              {step.id === "review" ? "Continue to ₹99 Review Booking" : editBaseline ? "Save and return to review" : "Continue"} <ArrowRight size={18} />
            </button>
          </div>
        </form>}
      </section>
    </div>
  </div>;
}
