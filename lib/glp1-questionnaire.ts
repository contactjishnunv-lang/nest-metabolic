export const GLP1_REVIEW_SERVICE = {
  name: "GLP-1 Expert Review",
  price: 99,
  includes: [
    "Clinical pharmacist-led questionnaire review and scheduled discussion",
    "Review of current medications and relevant medication history",
    "General GLP-1 medication information",
    "Medication-safety guidance, including potential side effects, precautions and drug interactions",
    "Preparation for an appropriate medical consultation, if eligible",
  ],
  excludes: [
    "Medical diagnosis or determination of treatment eligibility",
    "Doctor consultation or prescription",
    "Medicines",
    "Credits or discounts toward subsequent services",
  ],
};

export const DIRECT_CONSULTATION = {
  name: "Direct Doctor Consultation",
  price: 499,
  includes: [
    "One-to-one consultation with a qualified doctor (15 minutes)",
    "Medical assessment of weight management concerns",
    "Discussion of suitable treatment options",
    "Personalised medical recommendations",
    "Prescription, if clinically appropriate",
  ],
  excludes: [
    "Medicines or medication costs",
    "Laboratory investigations or diagnostic test charges",
    "Follow-up consultations unless included in the selected package",
  ],
};

type Condition = { id: string; answer: string };
type QuestionBase = { id: string; label: string; hint?: string; when?: Condition };
type ChoiceQuestion = QuestionBase & { kind: "single" | "multi"; options: string[]; required?: boolean; exclusive?: string };
type NumberQuestion = QuestionBase & { kind: "number"; unit: string; min: number; max?: number; integer?: boolean; required?: boolean };
type TextQuestion = QuestionBase & { kind: "text" };
export type Question = ChoiceQuestion | NumberQuestion | TextQuestion;
export type QuestionGroup = { title?: string; questions: Question[] };
export type QuestionnaireAnswers = Record<string, string | string[]>;

const YES_NO = ["Yes", "No"];
const OTHER = "Other (please specify)";
const UNSURE_GOAL = "I am not sure, I would like the doctor's advice";
const NO_METHODS = "None – I have not tried any weight management methods so far.";
const DISCUSS = "Prefer to discuss with the doctor";
const MEASUREMENT_LIMITS = {
  height: { min: 80, max: 250 },
  weight: { min: 20, max: 400 },
};

function single(id: string, label: string, options: string[], when?: Condition, hint?: string): ChoiceQuestion {
  return { kind: "single", id, label, options, required: true, when, hint };
}

function multi(id: string, label: string, options: string[]): ChoiceQuestion {
  return { kind: "multi", id, label, options };
}

function details(id: string, label: string, answerId: string, answer = "Yes"): TextQuestion {
  return { kind: "text", id, label, when: { id: answerId, answer } };
}

export const ABOUT_YOU: QuestionGroup[] = [{
  questions: [
    { kind: "number", id: "age", label: "What is your age?", unit: "years", min: 18, max: 90, integer: true, required: true, hint: "18 to 90 years" },
    single("gender", "What is your gender?", ["Male", "Female", "Other", "Prefer not to say"]),
    single("pregnancy-screen", "Are you currently pregnant, planning pregnancy or breastfeeding?", YES_NO, { id: "gender", answer: "Female" }),
    { kind: "number", id: "height", label: "What is your height?", unit: "cm", ...MEASUREMENT_LIMITS.height, required: true },
    { kind: "number", id: "current-weight", label: "What is your current weight?", unit: "kg", ...MEASUREMENT_LIMITS.weight, required: true, hint: "Use a weight measured in the last month." },
    { kind: "number", id: "goal-weight", label: "What is your goal weight?", unit: "kg", ...MEASUREMENT_LIMITS.weight, required: true },
    multi("goal-unsure", "Goal weight preference", [UNSURE_GOAL]),
    { kind: "number", id: "waist", label: "What is your waist circumference?", unit: "cm", min: 1, hint: "Optional" },
  ],
}];

export const VISIT_AND_GOALS: QuestionGroup[] = [{
  questions: [
    { ...multi("visit-reason", "What brings you to ObeNext today?", [
      "I am exploring a medically supervised weight management programme.",
      "I would like to know more about GLP-1 medications.",
      "I would like a doctor’s consultation for a new health concern.",
      "I would like a second opinion.",
      OTHER,
    ]), required: true, hint: "Select all that apply." },
    details("visit-other", "Please specify why you are visiting", "visit-reason", OTHER),
    { ...multi("health-goal", "What are your health goals?", [
      "Fat Loss",
      "Improve my metabolic health (blood sugar, cholesterol, blood pressure)",
      "Manage a health condition linked to weight (for example diabetes, PCOS, thyroid problems, fatty liver)",
      "I am not sure, I would like the doctor’s advice",
    ]), required: true, hint: "Select all that apply." },
  ],
}];

export const WEIGHT_MANAGEMENT_HISTORY: QuestionGroup[] = [{
  questions: [
    { ...multi("methods", "Which weight management methods have you tried before?", [
      "Dietary changes",
      "Intermittent fasting",
      "Calorie counting or calorie restriction",
      "Dietitian-guided weight management programme",
      "Weight-loss medications (e.g., semaglutide or tirzepatide)",
      "Weight-loss surgery (bariatric surgery)",
      OTHER,
      NO_METHODS,
    ]), exclusive: NO_METHODS, required: true, hint: "Select all that apply." },
    details("methods-other", "Please specify any other methods", "methods", OTHER),
  ],
}];

export const MEDICAL_HISTORY: QuestionGroup[] = [
  { title: "Diabetes, Hormones & Thyroid", questions: [multi("diabetes", "Have you been diagnosed with any of the following conditions?", [
    "Type 1 diabetes",
    "Type 2 diabetes",
    "Hypothyroidism (underactive thyroid)",
    "Hyperthyroidism (overactive thyroid)",
  ])] },
  { title: "Heart & Kidney Conditions", questions: [multi("heart-kidney", "Do you currently have, or have you previously experienced, any of the following?", [
    "Heart attack or stroke within the past 12 months",
    "Coronary artery disease",
    "Congestive heart failure",
    "Resting heart rate consistently above 110 beats per minute",
    "Blood pressure consistently above 160/100 mmHg",
    "Severe kidney disease",
    "Currently undergoing dialysis or expected to start dialysis",
  ])] },
  { title: "Digestive & Liver Conditions", questions: [multi("digestive-liver", "Have you ever been diagnosed with any of the following conditions?", [
    "Gastroparesis or delayed stomach emptying",
    "Bowel obstruction or serious digestive motility disorder",
    "Inflammatory bowel disease, including Crohn’s disease or Ulcerative Colitis",
    "Current or previous history of pancreatitis",
    "Gallstone or Gallbladder disease",
    "Severe liver disease, including cirrhosis",
  ])] },
];

export const HEALTH_BACKGROUND: QuestionGroup[] = [
  { title: "Cancer History", questions: [multi("cancer", "Do you have any personal or family history of the following?", [
    "Current cancer or undergoing cancer treatment",
    "Personal or family history of medullary thyroid cancer",
    "Personal or family history of Multiple Endocrine Neoplasia Syndrome Type 2 (MEN2)",
    "Personal or family history of Other Cancer",
  ])] },
  { title: "Eye & Vision Health", questions: [multi("eye-health", "Do you currently experience, or have you been diagnosed with, any of the following?", [
    "Diabetic retinopathy",
    "NAION (Non-arteritic Anterior Ischemic Optic Neuropathy)",
    "Blurred vision or other visual disturbances",
  ])] },
  { title: "Organ Transplant History", questions: [
    single("transplant", "Have you ever undergone an organ transplant?", YES_NO),
    single("anti-rejection", "Are you currently taking anti-rejection medication?", [...YES_NO, "Not applicable"], { id: "transplant", answer: "Yes" }),
  ] },
  { title: "Mental Health & Well-being", questions: [multi("mental-health", "Do any of the following apply to you?", [
    "Current or previous history of depression or anxiety",
    "Currently receiving treatment for a mental health condition",
  ])] },
];

export const LIFESTYLE: QuestionGroup[] = [{
  questions: [
    single("alcohol", "Alcohol consumption", ["Never", "Occasionally", "Weekly", "Daily", "Previously consumed, but stopped", DISCUSS]),
    single("smoking", "Smoking", ["Never smoked", "Currently smoking", "Previously smoked, but quit", DISCUSS]),
    single("tobacco", "Tobacco use", ["Never used", "Currently using", "Previously used, but quit", DISCUSS]),
    single("substance-use", "Other substance use", ["No", "Yes (please specify)", DISCUSS]),
    details("substance-other", "Please specify the substance", "substance-use", "Yes (please specify)"),
    single("activity", "Physical activity", ["Sedentary (little or no exercise)", "Lightly active", "Moderately active", "Very active"]),
    single("diet", "Dietary habits", ["Vegetarian", "Non-vegetarian", "Eggetarian", "Vegan", "Other"]),
    single("sleep", "Sleep pattern", ["Less than 5 hours", "5–6 hours", "7–8 hours", "More than 8 hours", "Irregular sleep pattern"]),
  ],
}];

export const HEALTH_CONFIRMATION: QuestionGroup[] = [
  { questions: [
    single("other-health", "Do any other medical conditions, health concerns, or relevant medical history apply to you that have not been mentioned in this questionnaire?", YES_NO),
    details("other-health-details", "Please provide details", "other-health"),
    { ...multi("no-conditions", "If none of the listed conditions or circumstances apply to you, please confirm below.", ["None of the above"]), required: true },
  ] },
  { title: "Pregnancy and Lactation", questions: [multi("pregnancy-details", "Do any of the following apply to you currently?", [
    "Currently pregnant",
    "Planning to become pregnant in the next 6–12 months",
    "Currently breastfeeding",
  ])] },
];

export const MEDICATION_HISTORY: QuestionGroup[] = [
  { title: "Current Medication Use", questions: [
    single("current-medications", "Are you currently taking any prescription medications, over-the-counter medicines, or supplements?", YES_NO),
    details("current-medication-details", "Please list the medication names, dosages, and frequency of use.", "current-medications"),
  ] },
  { title: "Previous Medication History", questions: [
    single("previous-medications", "Have you previously taken any medications for weight management, diabetes, or other health conditions?", YES_NO),
    details("previous-medication-details", "Please provide the medication names and duration of use.", "previous-medications"),
  ] },
  { title: "Medication Allergies", questions: [
    single("medication-allergies", "Do you have any known allergies or adverse reactions to medications?", YES_NO),
    details("medication-allergy-details", "Please specify the medication and describe the reaction.", "medication-allergies"),
  ] },
];

export function selectedAnswers(answers: QuestionnaireAnswers, id: string): string[] {
  const answer = answers[id];
  return Array.isArray(answer) ? answer : answer ? [answer] : [];
}

const MEDICAL_CHECKLISTS = ["diabetes", "heart-kidney", "digestive-liver", "cancer", "eye-health", "mental-health", "pregnancy-details"];

export function isQuestionVisible(question: Question, answers: QuestionnaireAnswers) {
  if (question.id === "goal-weight") return !selectedAnswers(answers, "goal-unsure").length;
  if (question.id === "no-conditions") {
    return answers["other-health"] === "No" && answers.transplant === "No"
      && !(answers.gender === "Female" && answers["pregnancy-screen"] === "Yes")
      && !MEDICAL_CHECKLISTS.some((id) => selectedAnswers(answers, id).length);
  }
  return !question.when || selectedAnswers(answers, question.when.id).includes(question.when.answer);
}

export function questionnaireHeightCm(height: string) {
  const heightCm = Number(height);
  return Number.isFinite(heightCm) && heightCm >= MEASUREMENT_LIMITS.height.min && heightCm <= MEASUREMENT_LIMITS.height.max
    ? heightCm
    : null;
}

export function calculateQuestionnaireBmi(height: string, weight: string) {
  const heightCm = questionnaireHeightCm(height);
  const weightKg = Number(weight);
  if (heightCm === null || !Number.isFinite(weightKg) || weightKg < MEASUREMENT_LIMITS.weight.min || weightKg > MEASUREMENT_LIMITS.weight.max) return null;
  return weightKg / (heightCm / 100) ** 2;
}
