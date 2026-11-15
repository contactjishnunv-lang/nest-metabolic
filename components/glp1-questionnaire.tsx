"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  LockKeyhole,
  Plus,
  Trash2,
} from "lucide-react";
import { Wordmark } from "@/components/header";
import {
  CONSIDERATION_OPTIONS,
  EXPERIENCE_OPTIONS,
  GLP1_HISTORY_OPTIONS,
  GLP1_MEDICINES,
  GLP1_PROGRESS_STAGES,
  GLP1_REVIEW_SERVICE,
  MEDICAL_HISTORY_GROUPS,
  MEASUREMENT_LIMITS,
  PREGNANCY_OPTIONS,
  PRIORITY_OPTIONS,
  SCREEN_STAGE,
  SEX_OPTIONS,
  VISIT_REASONS,
  calculateQuestionnaireBmi,
  type Option,
  type QuestionnaireScreenId,
} from "@/lib/glp1-questionnaire";
import styles from "./glp1-questionnaire.module.css";

type Medicine = { id: string; name: string; dose: string; frequency: string; reason: string };
type Answers = {
  height: string;
  weight: string;
  goalWeight: string;
  age: string;
  visitReason: string;
  sex: string;
  pregnancy: string[];
  medicalHistory: string[];
  otherCondition: string;
  considerations: string[];
  considerationDetails: string;
  medicationStatus: string;
  medicines: Medicine[];
  medicationFreeText: string;
  allergyStatus: string;
  allergyMedicine: string;
  allergyReaction: string;
  glp1History: string;
  glp1Medicine: string;
  glp1Brand: string;
  glp1Dose: string;
  glp1Schedule: string;
  glp1LastUse: string;
  experiences: string[];
  otherExperience: string;
  urgentStatus: string;
  priorities: string[];
  biggestQuestion: string;
  reportsStatus: string;
  reportsDescription: string;
  affordability: string;
  additionalInformation: string;
  consents: { service: boolean; doctor: boolean; accuracy: boolean; privacy: boolean };
};

const emptyMedicine = (): Medicine => ({ id: crypto.randomUUID(), name: "", dose: "", frequency: "", reason: "" });

const initialAnswers: Answers = {
  height: "",
  weight: "",
  goalWeight: "",
  age: "",
  visitReason: "",
  sex: "",
  pregnancy: [],
  medicalHistory: [],
  otherCondition: "",
  considerations: [],
  considerationDetails: "",
  medicationStatus: "",
  medicines: [],
  medicationFreeText: "",
  allergyStatus: "",
  allergyMedicine: "",
  allergyReaction: "",
  glp1History: "",
  glp1Medicine: "",
  glp1Brand: "",
  glp1Dose: "",
  glp1Schedule: "",
  glp1LastUse: "",
  experiences: [],
  otherExperience: "",
  urgentStatus: "",
  priorities: [],
  biggestQuestion: "",
  reportsStatus: "",
  reportsDescription: "",
  affordability: "",
  additionalInformation: "",
  consents: { service: false, doctor: false, accuracy: false, privacy: false },
};

const baseScreens: QuestionnaireScreenId[] = [
  "measurements",
  "visit",
  "sex",
  "medical-history",
  "considerations",
  "medications",
  "glp1-history",
  "experience",
  "priorities",
  "reports",
  "review",
];

function toggleExclusive(values: string[], id: string, exclusiveId = "none") {
  if (id === exclusiveId) return values.includes(id) ? [] : [id];
  const withoutExclusive = values.filter((value) => value !== exclusiveId);
  return withoutExclusive.includes(id) ? withoutExclusive.filter((value) => value !== id) : [...withoutExclusive, id];
}

function labelFor(options: Option[], id: string) {
  return options.find((option) => option.id === id)?.label ?? "Not provided";
}

function AnswerCard({ option, selected, multiple = false, onSelect }: { option: Option; selected: boolean; multiple?: boolean; onSelect: () => void }) {
  return (
    <button
      className={`${styles.answerCard} ${selected ? styles.selected : ""}`}
      type="button"
      role={multiple ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onSelect}
    >
      <span className={`${styles.control}${selected ? ` ${styles.controlSelected}` : ""}`} aria-hidden="true">{selected ? <Check size={15} /> : <Circle size={13} />}</span>
      <span>{option.label}</span>
    </button>
  );
}

function ChoiceGroup({ options, value, onChange, label }: { options: Option[]; value: string; onChange: (value: string) => void; label: string }) {
  return <div className={styles.choiceList} role="radiogroup" aria-label={label}>{options.map((option) => <AnswerCard key={option.id} option={option} selected={value === option.id} onSelect={() => onChange(option.id)} />)}</div>;
}

function MultiChoiceGroup({ options, values, onChange, label, exclusiveId = "none" }: { options: Option[]; values: string[]; onChange: (values: string[]) => void; label: string; exclusiveId?: string }) {
  return <div className={styles.choiceList} aria-label={label}>{options.map((option) => <AnswerCard key={option.id} option={option} multiple selected={values.includes(option.id)} onSelect={() => onChange(toggleExclusive(values, option.id, exclusiveId))} />)}</div>;
}

function Field({ id, label, value, onChange, type = "text", helper, min, max, required = false }: { id: string; label: string; value: string; onChange: (value: string) => void; type?: string; helper?: string; min?: number; max?: number; required?: boolean }) {
  return <label className={styles.field} htmlFor={id}><span>{label}{required ? <b aria-hidden="true"> *</b> : null}</span>{helper ? <small>{helper}</small> : null}<input id={id} type={type} inputMode={type === "number" ? "decimal" : undefined} min={min} max={max} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

function TextArea({ id, label, value, onChange, helper }: { id: string; label: string; value: string; onChange: (value: string) => void; helper?: string }) {
  return <label className={styles.field} htmlFor={id}><span>{label}</span>{helper ? <small>{helper}</small> : null}<textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

export function Glp1Questionnaire() {
  const [answers, setAnswers] = useState<Answers>(initialAnswers);
  const [screenIndex, setScreenIndex] = useState(0);
  const [error, setError] = useState("");
  const [returnToReview, setReturnToReview] = useState(false);
  const [bookingNotice, setBookingNotice] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const screens = useMemo(() => {
    const next = [...baseScreens];
    if (answers.glp1History === "current" || answers.glp1History === "previous") next.splice(7, 0, "glp1-details");
    return next;
  }, [answers.glp1History]);

  const screen = screens[Math.min(screenIndex, screens.length - 1)];
  const stage = SCREEN_STAGE[screen];
  const bmi = calculateQuestionnaireBmi(answers.height, answers.weight);
  const progress = Math.round(((screenIndex + 1) / screens.length) * 100);

  const update = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((current) => ({ ...current, [key]: value }));
    setError("");
  };

  useEffect(() => {
    topRef.current?.focus({ preventScroll: true });
    topRef.current?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  }, [screen]);

  const validationMessage = () => {
    if (screen === "measurements") {
      const height = Number(answers.height);
      const weight = Number(answers.weight);
      const goal = answers.goalWeight ? Number(answers.goalWeight) : null;
      if (!answers.height || height < MEASUREMENT_LIMITS.heightCm.min || height > MEASUREMENT_LIMITS.heightCm.max) return "Enter a height between 80 and 250 cm.";
      if (!answers.weight || weight < MEASUREMENT_LIMITS.weightKg.min || weight > MEASUREMENT_LIMITS.weightKg.max) return "Enter a current weight between 20 and 400 kg.";
      if (goal !== null && (goal < MEASUREMENT_LIMITS.goalWeightKg.min || goal > MEASUREMENT_LIMITS.goalWeightKg.max)) return "Enter a goal weight between 20 and 400 kg, or leave it blank.";
    }
    if (screen === "visit") {
      const age = Number(answers.age);
      if (!Number.isInteger(age) || age < 1 || age > 120) return "Enter your age in completed years.";
      if (age < 18) return "This adult pharmacist-review demonstration is available only to people aged 18 or older.";
      if (!answers.visitReason) return "Choose the reason that best describes your visit.";
    }
    if (screen === "sex" && !answers.sex) return "Choose an option, including 'Prefer not to say' if that is right for you.";
    if (screen === "sex" && answers.sex !== "male" && !answers.pregnancy.length) return "Choose any relevant pregnancy-related information, or select an unsure or none option.";
    if (screen === "medical-history" && !answers.medicalHistory.length) return "Choose any relevant conditions, 'None of the above', or 'Not sure'.";
    if (screen === "medical-history" && answers.medicalHistory.includes("another-condition") && !answers.otherCondition.trim()) return "Briefly describe the other significant condition.";
    if (screen === "considerations" && !answers.considerations.length) return "Choose any relevant situations, 'None of the above', or 'I'm not sure'.";
    if (screen === "medications") {
      if (!answers.medicationStatus) return "Choose whether you currently take any medications.";
      if (answers.medicationStatus === "yes" && !answers.medicines.some((medicine) => medicine.name.trim()) && !answers.medicationFreeText.trim()) return "Add at least one medicine name, write what you remember, or enter 'Not sure'.";
      if (!answers.allergyStatus) return "Choose whether you have experienced a serious medicine allergy.";
      if (answers.allergyStatus === "yes" && !answers.allergyMedicine.trim() && !answers.allergyReaction.trim()) return "Share the medicine or reaction if known, or enter 'Not sure'.";
    }
    if (screen === "glp1-history" && !answers.glp1History) return "Choose the option that best reflects your GLP-1 medication history.";
    if (screen === "glp1-details" && (!answers.glp1Medicine || !answers.glp1Schedule || !answers.glp1LastUse)) return "Choose the medicine, how it was taken, and when you last used it. 'Not sure' is available.";
    if (screen === "experience" && !answers.urgentStatus) return "Choose whether you are experiencing severe or potentially urgent symptoms.";
    if (screen === "experience" && ["current", "previous"].includes(answers.glp1History) && !answers.experiences.length) return "Choose any concerns or 'No concerns to report'.";
    if (screen === "priorities" && !answers.priorities.length) return "Choose at least one topic you would like to discuss.";
    if (screen === "reports" && (!answers.reportsStatus || !answers.affordability)) return "Choose an answer for reports and affordability. 'Not sure' and 'Maybe later' are available.";
    if (screen === "review" && !Object.values(answers.consents).every(Boolean)) return "Please review and confirm each consent statement. None are preselected.";
    return "";
  };

  const next = () => {
    const message = validationMessage();
    if (message) { setError(message); return; }
    if (returnToReview && screen !== "review") {
      setReturnToReview(false);
      setScreenIndex(screens.indexOf("review"));
      return;
    }
    setScreenIndex((current) => Math.min(screens.length - 1, current + 1));
  };

  const back = () => {
    setError("");
    if (returnToReview) {
      setReturnToReview(false);
      setScreenIndex(screens.indexOf("review"));
      return;
    }
    setScreenIndex((current) => Math.max(0, current - 1));
  };

  const editScreen = (id: QuestionnaireScreenId) => {
    setReturnToReview(true);
    setScreenIndex(screens.indexOf(id));
  };

  const setMedicine = (id: string, key: keyof Omit<Medicine, "id">, value: string) => update("medicines", answers.medicines.map((medicine) => medicine.id === id ? { ...medicine, [key]: value } : medicine));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <button type="button" className={styles.headerBack} onClick={back} disabled={screenIndex === 0}><ArrowLeft size={19} /><span>Back</span></button>
          <Wordmark className={styles.wordmark} />
          <Link href="/" className={styles.exit}>Exit</Link>
        </div>
        <div className={styles.progressArea} aria-label={`Questionnaire progress: ${progress}%`}>
          <div className={styles.progressSegments} aria-hidden="true">{GLP1_PROGRESS_STAGES.map((label, index) => <span className={index <= stage ? styles.progressActive : ""} key={label} />)}</div>
          <p><span>{GLP1_PROGRESS_STAGES[stage]}</span><span>{progress}% complete</span></p>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.demoNotice}><LockKeyhole size={17} /><span><b>Non-live demonstration.</b> Use fictional information only. Nothing is submitted, stored, booked or charged.</span></div>
        <section className={styles.question} ref={topRef} tabIndex={-1} key={screen} aria-live="polite">
          {screen === "measurements" && <>
            <QuestionHeading title="What is your current height and weight?" text="These measurements help us understand your health information before your pharmacist review." />
            <div className={styles.fieldGrid}>
              <Field id="height" label="Height (cm)" type="number" min={80} max={250} required value={answers.height} onChange={(value) => update("height", value)} />
              <Field id="weight" label="Current weight (kg)" type="number" min={20} max={400} required value={answers.weight} onChange={(value) => update("weight", value)} />
            </div>
            <Field id="goal-weight" label="Goal weight (kg)" type="number" min={20} max={400} value={answers.goalWeight} onChange={(value) => update("goalWeight", value)} helper="Optional" />
            <div className={styles.bmi} aria-live="polite"><span>Estimated BMI</span><strong>{bmi ? `${bmi.toFixed(1)} kg/m²` : "Enter height and weight"}</strong><p>BMI is only one measurement. A doctor considers your overall health before making treatment decisions.</p></div>
          </>}

          {screen === "visit" && <>
            <QuestionHeading title="What brings you to Nest today?" text="Tell us your age and choose the reason that best describes your visit." />
            <Field id="age" label="How old are you?" type="number" min={1} max={120} required value={answers.age} onChange={(value) => update("age", value)} helper="Age in completed years" />
            {Number(answers.age) > 0 && Number(answers.age) < 18 ? <div className={styles.safetyNotice}><AlertTriangle size={21} /><div><b>This adult review pathway is not appropriate for people under 18.</b><p>Please speak with a parent or guardian and an appropriately qualified medical professional. If symptoms are urgent, seek immediate medical care.</p></div></div> : null}
            <ChoiceGroup options={VISIT_REASONS} value={answers.visitReason} onChange={(value) => update("visitReason", value)} label="Reason for visiting" />
          </>}

          {screen === "sex" && <>
            <QuestionHeading title="What sex were you assigned at birth?" text="This helps us identify which additional health questions may be relevant." />
            <ChoiceGroup options={SEX_OPTIONS} value={answers.sex} onChange={(value) => { update("sex", value); if (value === "male") update("pregnancy", []); }} label="Sex assigned at birth" />
            {answers.sex && answers.sex !== "male" ? <div className={styles.subQuestion}><h2>Could any of the following apply to you?</h2><MultiChoiceGroup options={PREGNANCY_OPTIONS} values={answers.pregnancy} onChange={(values) => update("pregnancy", values)} label="Pregnancy-related information" /></div> : null}
          </>}

          {screen === "medical-history" && <>
            <QuestionHeading title="Have you ever been diagnosed with any of the following conditions?" text="Select all that apply. Your pharmacist will review relevant information with you." />
            <div className={styles.groupedChoices}>{MEDICAL_HISTORY_GROUPS.map((group) => <fieldset key={group.id} className={styles.optionGroup}><legend>{group.label}</legend><MultiChoiceGroup options={group.options} values={answers.medicalHistory} onChange={(values) => update("medicalHistory", values)} label={group.label} /></fieldset>)}</div>
            {answers.medicalHistory.includes("another-condition") ? <TextArea id="other-condition" label="Please describe the other significant condition" value={answers.otherCondition} onChange={(value) => update("otherCondition", value)} /> : null}
          </>}

          {screen === "considerations" && <>
            <QuestionHeading title="Do any of these situations apply to you?" text="These details may be relevant when discussing medication safety and next steps." />
            <MultiChoiceGroup options={CONSIDERATION_OPTIONS} values={answers.considerations} onChange={(values) => update("considerations", values)} label="Other health and treatment considerations" />
            {!answers.considerations.includes("none") ? <TextArea id="consideration-details" label="Anything helpful to add?" helper="Optional. Do not enter real health information in this demonstration." value={answers.considerationDetails} onChange={(value) => update("considerationDetails", value)} /> : null}
          </>}

          {screen === "medications" && <>
            <QuestionHeading title="Are you currently taking any medications?" text="Include prescription and over-the-counter medicines if known." />
            <ChoiceGroup options={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }, { id: "not-sure", label: "Not sure" }]} value={answers.medicationStatus} onChange={(value) => { update("medicationStatus", value); if (value !== "yes") update("medicines", []); }} label="Current medication status" />
            {answers.medicationStatus === "yes" ? <div className={styles.medicationPanel}><div><h2>Please list your current medications.</h2><p>Include the name, strength or dose, and frequency if known.</p></div>{answers.medicines.map((medicine, index) => <fieldset className={styles.medicineEntry} key={medicine.id}><legend>Medicine {index + 1}</legend><div className={styles.fieldGrid}><Field id={`medicine-${medicine.id}`} label="Medicine name" value={medicine.name} onChange={(value) => setMedicine(medicine.id, "name", value)} /><Field id={`dose-${medicine.id}`} label="Strength or dose" value={medicine.dose} onChange={(value) => setMedicine(medicine.id, "dose", value)} /><Field id={`frequency-${medicine.id}`} label="Frequency" value={medicine.frequency} onChange={(value) => setMedicine(medicine.id, "frequency", value)} /><Field id={`reason-${medicine.id}`} label="Reason (optional)" value={medicine.reason} onChange={(value) => setMedicine(medicine.id, "reason", value)} /></div><button type="button" className={styles.removeButton} onClick={() => update("medicines", answers.medicines.filter((item) => item.id !== medicine.id))}><Trash2 size={16} />Remove</button></fieldset>)}<button type="button" className={styles.addButton} onClick={() => update("medicines", [...answers.medicines, emptyMedicine()])}><Plus size={17} />Add another medicine</button><TextArea id="medicine-free-text" label="Or write what you remember" helper="You may enter 'Not sure' if details are unavailable." value={answers.medicationFreeText} onChange={(value) => update("medicationFreeText", value)} /></div> : null}
            <div className={styles.subQuestion}><h2>Have you ever experienced a serious allergic reaction to a medicine?</h2><ChoiceGroup options={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }, { id: "not-sure", label: "Not sure" }]} value={answers.allergyStatus} onChange={(value) => update("allergyStatus", value)} label="Serious medicine allergy" />{answers.allergyStatus === "yes" ? <div className={styles.fieldGrid}><Field id="allergy-medicine" label="Medicine name, if known" value={answers.allergyMedicine} onChange={(value) => update("allergyMedicine", value)} /><Field id="allergy-reaction" label="Reaction, if known" value={answers.allergyReaction} onChange={(value) => update("allergyReaction", value)} /></div> : null}</div>
          </>}

          {screen === "glp1-history" && <>
            <QuestionHeading title="Are you currently using, or have you previously used, a GLP-1-based medication?" text="Choose the closest answer. You can discuss uncertainty with the pharmacist." />
            <ChoiceGroup options={GLP1_HISTORY_OPTIONS} value={answers.glp1History} onChange={(value) => { update("glp1History", value); if (!["current", "previous"].includes(value)) { update("glp1Medicine", ""); update("experiences", []); } }} label="GLP-1 medication history" />
          </>}

          {screen === "glp1-details" && <>
            <QuestionHeading title="Which GLP-1-based medication have you used?" text="This documents medication history. It does not recommend a product, strength or dose." />
            <ChoiceGroup options={GLP1_MEDICINES} value={answers.glp1Medicine} onChange={(value) => update("glp1Medicine", value)} label="GLP-1 medication" />
            <div className={styles.fieldGrid}><Field id="glp1-brand" label="Prescribed product or brand name" helper="Optional" value={answers.glp1Brand} onChange={(value) => update("glp1Brand", value)} /><Field id="glp1-dose" label="Strength or dose as recorded" helper="Optional" value={answers.glp1Dose} onChange={(value) => update("glp1Dose", value)} /></div>
            <div className={styles.subQuestion}><h2>How was it taken?</h2><ChoiceGroup options={[{ id: "weekly", label: "Once-weekly injection" }, { id: "daily", label: "Once-daily injection" }, { id: "oral", label: "Oral tablet" }, { id: "another", label: "Another schedule" }, { id: "not-sure", label: "Not sure" }]} value={answers.glp1Schedule} onChange={(value) => update("glp1Schedule", value)} label="How medication was taken" /></div>
            <div className={styles.subQuestion}><h2>When did you last use it?</h2><ChoiceGroup options={[{ id: "current", label: "Currently using it" }, { id: "month", label: "Within the past month" }, { id: "one-three-months", label: "One to three months ago" }, { id: "over-three-months", label: "More than three months ago" }, { id: "not-sure", label: "Not sure" }]} value={answers.glp1LastUse} onChange={(value) => update("glp1LastUse", value)} label="When medication was last used" /></div>
          </>}

          {screen === "experience" && <>
            <QuestionHeading title="Have you experienced any concerns while using GLP-1 medication?" text={(["current", "previous"].includes(answers.glp1History)) ? "Select any concerns you would like to discuss." : "We will still check whether you need urgent medical support before continuing."} />
            {(["current", "previous"].includes(answers.glp1History)) ? <><MultiChoiceGroup options={EXPERIENCE_OPTIONS} values={answers.experiences} onChange={(values) => update("experiences", values)} label="GLP-1 treatment concerns" exclusiveId="no-concerns-to-report" />{answers.experiences.includes("another-concern") ? <TextArea id="other-experience" label="Describe the other concern" value={answers.otherExperience} onChange={(value) => update("otherExperience", value)} /> : null}</> : null}
            <div className={styles.subQuestion}><h2>Are you currently experiencing any severe or potentially urgent symptoms?</h2><ChoiceGroup options={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }, { id: "not-sure", label: "Not sure" }]} value={answers.urgentStatus} onChange={(value) => update("urgentStatus", value)} label="Urgent symptoms" />{answers.urgentStatus === "yes" || answers.urgentStatus === "not-sure" ? <div className={styles.urgentNotice} role="alert"><AlertTriangle size={22} /><div><b>Do not wait for this questionnaire or a paid review.</b><p>If symptoms are severe, worsening, or you feel acutely unwell, contact local emergency services or go to the nearest emergency department now. This draft guidance requires clinical-lead approval before public activation.</p></div></div> : null}</div>
          </>}

          {screen === "priorities" && <>
            <QuestionHeading title="What matters most to you when exploring medical weight-management treatment?" text="Select the topics you would most like to discuss with your pharmacist." />
            <MultiChoiceGroup options={PRIORITY_OPTIONS} values={answers.priorities} onChange={(values) => update("priorities", values)} label="Discussion priorities" exclusiveId="__none__" />
            <TextArea id="biggest-question" label="What is your biggest question about GLP-1 medicines?" helper="Optional" value={answers.biggestQuestion} onChange={(value) => update("biggestQuestion", value)} />
          </>}

          {screen === "reports" && <>
            <QuestionHeading title="Do you have any recent medical reports you would like the pharmacist to know about?" text="Secure uploads are unavailable in this demonstration. Do not enter identifying details." />
            <ChoiceGroup options={[{ id: "yes", label: "Yes, I have recent reports." }, { id: "no", label: "No, I don't have recent reports." }, { id: "not-sure", label: "I'm not sure which reports are relevant." }]} value={answers.reportsStatus} onChange={(value) => update("reportsStatus", value)} label="Recent medical reports" />
            {answers.reportsStatus === "yes" ? <TextArea id="reports-description" label="Describe the types of reports available" helper="Do not upload files or enter patient identifiers in this demonstration." value={answers.reportsDescription} onChange={(value) => update("reportsDescription", value)} /> : null}
            <div className={styles.subQuestion}><h2>Would you like to discuss affordability during your pharmacist review?</h2><ChoiceGroup options={[{ id: "yes", label: "Yes" }, { id: "no", label: "No" }, { id: "later", label: "Maybe later" }]} value={answers.affordability} onChange={(value) => update("affordability", value)} label="Discuss affordability" /></div>
            <TextArea id="additional-information" label="Is there anything else you would like the pharmacist to know?" helper="Optional. Use fictional information only." value={answers.additionalInformation} onChange={(value) => update("additionalInformation", value)} />
          </>}

          {screen === "review" && <>
            <QuestionHeading title="You're almost finished." text="Review your fictional demonstration information before previewing the pharmacist-review booking process." />
            <div className={styles.reviewList}>
              <ReviewSection title="Basic information" onEdit={() => editScreen("visit")} lines={[`${answers.age || "Not provided"} years`, labelFor(VISIT_REASONS, answers.visitReason), labelFor(SEX_OPTIONS, answers.sex)]} />
              <ReviewSection title="Measurements" onEdit={() => editScreen("measurements")} lines={[`${answers.height || "-"} cm, ${answers.weight || "-"} kg`, bmi ? `Estimated BMI ${bmi.toFixed(1)} kg/m²` : "BMI unavailable", answers.goalWeight ? `Goal weight ${answers.goalWeight} kg` : "No goal weight provided"]} />
              <ReviewSection title="Medical history" onEdit={() => editScreen("medical-history")} lines={[answers.medicalHistory.length ? `${answers.medicalHistory.length} selection(s) recorded` : "Not provided", answers.considerations.length ? `${answers.considerations.length} other consideration(s) recorded` : "No other considerations recorded"]} />
              <ReviewSection title="Current medications" onEdit={() => editScreen("medications")} lines={[labelFor([{ id: "yes", label: "Taking medication" }, { id: "no", label: "No current medication" }, { id: "not-sure", label: "Not sure" }], answers.medicationStatus), `${answers.medicines.length} structured medicine entr${answers.medicines.length === 1 ? "y" : "ies"}`]} />
              <ReviewSection title="GLP-1 medication history" onEdit={() => editScreen("glp1-history")} lines={[labelFor(GLP1_HISTORY_OPTIONS, answers.glp1History), answers.glp1Medicine ? labelFor(GLP1_MEDICINES, answers.glp1Medicine) : "No medication details requested"]} />
              <ReviewSection title="Concerns and priorities" onEdit={() => editScreen("experience")} lines={[`${answers.experiences.length} concern(s) recorded`, `${answers.priorities.length} discussion priorit${answers.priorities.length === 1 ? "y" : "ies"}`]} />
              <ReviewSection title="Reports and additional information" onEdit={() => editScreen("reports")} lines={[answers.reportsStatus ? `Reports: ${answers.reportsStatus}` : "Reports not provided", answers.affordability ? `Affordability discussion: ${answers.affordability}` : "Affordability preference not provided"]} />
            </div>
            <div className={styles.pricingSummary}><div><span>{GLP1_REVIEW_SERVICE.name}</span><strong>₹{GLP1_REVIEW_SERVICE.price}</strong></div><div className={styles.inclusionGrid}><div><h2>Includes</h2><ul><li>Questionnaire review</li><li>Short scheduled pharmacist discussion</li><li>General medication-safety information</li><li>Preparation for an appropriate medical consultation</li></ul></div><div><h2>Does not include</h2><ul><li>Medical diagnosis or treatment-eligibility determination</li><li>Doctor consultation or prescription</li><li>Medicines</li><li>Credits or discounts toward later services</li></ul></div></div></div>
            <fieldset className={styles.consent}><legend>Review each confirmation</legend><Consent checked={answers.consents.service} onChange={(checked) => update("consents", { ...answers.consents, service: checked })}>I understand this is a limited pharmacist information and preparation service.</Consent><Consent checked={answers.consents.doctor} onChange={(checked) => update("consents", { ...answers.consents, doctor: checked })}>I understand that medical treatment decisions require an appropriately qualified doctor.</Consent><Consent checked={answers.consents.accuracy} onChange={(checked) => update("consents", { ...answers.consents, accuracy: checked })}>I confirm that the demonstration answers I reviewed are accurate for this fictional walkthrough.</Consent><Consent checked={answers.consents.privacy} onChange={(checked) => update("consents", { ...answers.consents, privacy: checked })}>I understand that a legally reviewed privacy notice and consent process are required before real patient use.</Consent></fieldset>
            {bookingNotice ? <div className={styles.safetyNotice} role="status"><LockKeyhole size={21} /><div><b>Live booking and payment are not connected.</b><p>No case, appointment, payment or medical record was created. This demonstration stops safely here.</p></div></div> : null}
          </>}

          {error ? <p className={styles.error} role="alert">{error}</p> : null}
          <div className={styles.actions}>
            {screen === "review" ? <><button className={styles.primaryButton} type="button" onClick={() => { const message = validationMessage(); if (message) setError(message); else setBookingNotice(true); }}>Continue to ₹99 Review Booking <ArrowRight size={18} /></button><Link className={styles.secondaryButton} href="/initial-consultation">Book Doctor Consultation Directly - ₹499</Link></> : <button className={styles.primaryButton} type="button" onClick={next}>{returnToReview ? "Save and return to review" : "Continue"}<ArrowRight size={18} /></button>}
          </div>
        </section>
      </main>
    </div>
  );
}

function QuestionHeading({ title, text }: { title: string; text: string }) {
  return <div className={styles.questionHeading}><h1>{title}</h1><p>{text}</p></div>;
}

function ReviewSection({ title, lines, onEdit }: { title: string; lines: string[]; onEdit: () => void }) {
  return <section className={styles.reviewSection}><div><h2>{title}</h2>{lines.map((line, index) => <p key={`${line}-${index}`}>{line}</p>)}</div><button type="button" onClick={onEdit}>Edit<span className="sr-only"> {title}</span></button></section>;
}

function Consent({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: React.ReactNode }) {
  return <label className={styles.consentRow}><input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} /><span>{children}</span></label>;
}
