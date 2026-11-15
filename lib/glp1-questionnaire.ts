export const GLP1_REVIEW_SERVICE = {
  id: "glp1-pharmacist-review",
  name: "GLP-1 Pharmacist Review",
  price: 99,
  status: "demonstration",
  clinicalContentVersion: "draft-2026-10-31",
} as const;

export const GLP1_PROGRESS_STAGES = [
  "Your Measurements",
  "Medical History",
  "Medicines",
  "Your Priorities",
  "Review & Next Steps",
] as const;

export type QuestionnaireScreenId =
  | "measurements"
  | "visit"
  | "sex"
  | "medical-history"
  | "considerations"
  | "medications"
  | "glp1-history"
  | "glp1-details"
  | "experience"
  | "priorities"
  | "reports"
  | "review";

export const SCREEN_STAGE: Record<QuestionnaireScreenId, number> = {
  measurements: 0,
  visit: 0,
  sex: 1,
  "medical-history": 1,
  considerations: 1,
  medications: 2,
  "glp1-history": 2,
  "glp1-details": 2,
  experience: 2,
  priorities: 3,
  reports: 3,
  review: 4,
};

export type Option = { id: string; label: string };
export type OptionGroup = { id: string; label: string; options: Option[] };

export const VISIT_REASONS: Option[] = [
  { id: "weight-management", label: "I'm exploring medically supervised weight-management options." },
  { id: "safety", label: "I want to understand GLP-1 medication safety." },
  { id: "metabolic-concern", label: "I have diabetes or another metabolic concern." },
  { id: "current-glp1", label: "I'm already using a GLP-1 medication." },
  { id: "past-glp1", label: "I've used a GLP-1 medication in the past." },
  { id: "guidance", label: "I'm unsure and would like some guidance." },
];

export const SEX_OPTIONS: Option[] = [
  { id: "female", label: "Female" },
  { id: "male", label: "Male" },
  { id: "intersex-or-other", label: "Intersex or another designation" },
  { id: "prefer-not", label: "Prefer not to say" },
];

export const PREGNANCY_OPTIONS: Option[] = [
  { id: "pregnant", label: "I am currently pregnant." },
  { id: "may-be-pregnant", label: "I may be pregnant." },
  { id: "breastfeeding", label: "I am breastfeeding." },
  { id: "planning", label: "I am planning a pregnancy." },
  { id: "none", label: "None of these apply." },
  { id: "unsure-private", label: "I'm unsure or would prefer to discuss this privately." },
];

export const MEDICAL_HISTORY_GROUPS: OptionGroup[] = [
  {
    id: "heart-circulation",
    label: "Heart and circulation",
    options: [
      ["coronary-artery-disease", "Coronary artery disease"],
      ["heart-failure", "Heart failure"],
      ["heart-attack", "Previous heart attack"],
      ["stroke", "Previous stroke"],
      ["high-blood-pressure", "High blood pressure"],
      ["heart-rhythm", "Heart rhythm or unusually fast heart-rate concerns"],
    ].map(([id, label]) => ({ id, label })),
  },
  {
    id: "diabetes-hormones",
    label: "Diabetes and hormones",
    options: [
      ["type-1-diabetes", "Type 1 diabetes"],
      ["type-2-diabetes", "Type 2 diabetes"],
      ["type-2-insulin", "Type 2 diabetes treated with insulin"],
      ["thyroid-disease", "Thyroid disease, including untreated hypothyroidism"],
      ["endocrine-disorder", "Other diagnosed endocrine disorders"],
    ].map(([id, label]) => ({ id, label })),
  },
  {
    id: "kidneys-liver",
    label: "Kidneys and liver",
    options: [
      ["kidney-disease", "Chronic or severe kidney disease"],
      ["dialysis", "Kidney dialysis"],
      ["liver-disease", "Advanced liver disease or cirrhosis"],
    ].map(([id, label]) => ({ id, label })),
  },
  {
    id: "digestion",
    label: "Stomach and digestion",
    options: [
      ["pancreatitis", "Previous or current pancreatitis"],
      ["gallbladder", "Gallstones or gallbladder disease"],
      ["gastroparesis", "Gastroparesis or delayed stomach emptying"],
      ["bowel-obstruction", "Bowel obstruction or serious digestive motility disorder"],
      ["ibd", "Inflammatory bowel disease, including Crohn's disease or ulcerative colitis"],
    ].map(([id, label]) => ({ id, label })),
  },
  {
    id: "thyroid-cancer",
    label: "Thyroid and cancer history",
    options: [
      ["personal-mtc", "Personal history of medullary thyroid carcinoma"],
      ["family-mtc", "Family history of medullary thyroid carcinoma"],
      ["men2", "Personal or family history of MEN2"],
      ["other-thyroid-cancer", "Other thyroid cancer, thyroid nodules or thyroid tumours"],
      ["active-cancer", "Active cancer or cancer requiring ongoing follow-up"],
    ].map(([id, label]) => ({ id, label })),
  },
  {
    id: "eye-vision",
    label: "Eye and vision health",
    options: [
      ["retinopathy", "Diabetic retinopathy"],
      ["diabetes-vision", "Significant diabetes-related vision changes"],
      ["serious-eye-disease", "Other serious eye disease under medical care"],
    ].map(([id, label]) => ({ id, label })),
  },
  {
    id: "mental-behavioural",
    label: "Mental and behavioural health",
    options: [
      ["eating-disorder", "Current or previous eating disorder"],
      ["mental-health-care", "A mental-health condition requiring active care"],
      ["substance-use", "Concerns about alcohol or substance use"],
    ].map(([id, label]) => ({ id, label })),
  },
  {
    id: "other",
    label: "Other conditions",
    options: [
      ["organ-transplant", "Organ transplant"],
      ["another-condition", "Another significant medical condition not listed"],
      ["none", "None of the above"],
      ["not-sure", "Not sure"],
    ].map(([id, label]) => ({ id, label })),
  },
];

export const CONSIDERATION_OPTIONS: Option[] = [
  ["bariatric-surgery", "I have previously undergone weight-loss or bariatric surgery."],
  ["abdominal-surgery", "I have had major abdominal surgery within the past year."],
  ["awaiting-procedure", "I am awaiting surgery or another procedure involving anaesthesia or sedation."],
  ["opioids", "I regularly use opioid pain medication."],
  ["blood-thinner", "I take blood-thinning medication."],
  ["immunosuppressant", "I use medication that suppresses my immune system after an organ transplant."],
  ["very-high-bp", "I have recently been told that my blood pressure is very high."],
  ["high-heart-rate", "I have recently been told that my resting heart rate is unusually high."],
  ["severe-vomiting", "I have experienced frequent or severe vomiting."],
  ["none", "None of the above."],
  ["not-sure", "I'm not sure."],
].map(([id, label]) => ({ id, label }));

export const GLP1_HISTORY_OPTIONS: Option[] = [
  { id: "current", label: "Yes, I currently use one." },
  { id: "previous", label: "Yes, I used one in the past." },
  { id: "never", label: "No, I have never used one." },
  { id: "not-sure", label: "I'm not sure." },
];

export const GLP1_MEDICINES: Option[] = [
  ["semaglutide", "Semaglutide"],
  ["tirzepatide", "Tirzepatide"],
  ["liraglutide", "Liraglutide"],
  ["dulaglutide", "Dulaglutide"],
  ["exenatide", "Exenatide"],
  ["another", "Another medication"],
  ["not-sure", "I'm not sure of the name."],
].map(([id, label]) => ({ id, label }));

export const EXPERIENCE_OPTIONS: Option[] = [
  "Nausea",
  "Vomiting",
  "Constipation",
  "Diarrhoea",
  "Abdominal discomfort",
  "Dizziness or symptoms that may be associated with low blood sugar",
  "Difficulty eating or drinking enough",
  "An allergic reaction",
  "Another concern",
  "No concerns to report",
].map((label) => ({ id: label.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), label }));

export const PRIORITY_OPTIONS: Option[] = [
  "Understanding whether medication is something I should discuss with a doctor",
  "Understanding possible side effects",
  "Managing treatment-related costs",
  "Learning about medication safety",
  "Protecting muscle strength during weight management",
  "Understanding blood-glucose and metabolic-health concerns",
  "Getting nutritional and lifestyle support",
  "Understanding longer-term treatment and monitoring",
  "Discussing my previous experience with medication",
  "Another concern",
].map((label) => ({ id: label.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""), label }));

export const MEASUREMENT_LIMITS = {
  heightCm: { min: 80, max: 250 },
  weightKg: { min: 20, max: 400 },
  goalWeightKg: { min: 20, max: 400 },
  age: { min: 1, max: 120 },
} as const;

export function calculateQuestionnaireBmi(height: string, weight: string) {
  const heightCm = Number(height);
  const weightKg = Number(weight);
  if (!Number.isFinite(heightCm) || !Number.isFinite(weightKg) || heightCm <= 0 || weightKg <= 0) return null;
  if (heightCm < MEASUREMENT_LIMITS.heightCm.min || heightCm > MEASUREMENT_LIMITS.heightCm.max) return null;
  if (weightKg < MEASUREMENT_LIMITS.weightKg.min || weightKg > MEASUREMENT_LIMITS.weightKg.max) return null;
  return weightKg / (heightCm / 100) ** 2;
}

export const DEMO_WORKFLOW_STATES = [
  "Draft",
  "Awaiting Payment",
  "Awaiting Pharmacist Review",
  "Review Scheduled",
  "Review Completed",
  "Medical Consultation Suggested",
  "Closed",
] as const;
