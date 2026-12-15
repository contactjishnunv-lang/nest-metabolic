/**
 * Know Your Numbers — English copy.
 * All patient-facing text, guide steps and image alt text live here so
 * Malayalam and Hindi versions can be added later as copy.ml.ts / copy.hi.ts.
 */
import type { KynField, KynResult, KynWarning } from "./calculate";

type ReadyResult = Extract<KynResult, { state: "ready" }>;

export type GuideId = "waist" | "hip" | "neck" | "height" | "weight";

export type Guide = {
  title: string;
  summary: string;
  steps: string[];
  keyPoints: string[];
  imageAlt: string;
  note?: string;
};

const lower = (label: string) => label.toLowerCase();

export const KYN_COPY = {
  title: "Know Your Numbers",
  intro: "Understand your BMI and waist-based measurements using both standard and Asian Indian reference values.",
  launcher: "Know your numbers",
  launcherAria: "Open Know Your Numbers calculator",
  privacy: "Your numbers stay in this browser tab. Nothing is sent to ObeNext or saved to an account.",
  clear: "Clear all",
  openFull: "Open full results and print",
  print: "Print or save as PDF",
  required: "Required",
  optional: "Optional — adds more results",
  howToMeasure: "How to measure",
  waistFrontViewAlt: "Front view of the torso showing the lowest rib, the hip bone and the midpoint between them where the tape goes.",
  guidePageLink: "Open the full measurement guide",
  guidePage: {
    eyebrow: "Measure accurately",
    title: "Measurement guide",
    intro: "Waist, hip and neck results are only reliable when the measurement is taken in the right place. Each guide shows where and how to measure.",
    figureToggle: "Show figure",
    back: "Back to Know Your Numbers",
  },
  genderNote: "Reference values differ for men and women.",
  pregnantQuestion: "Are you currently pregnant?",
  pregnantMessage:
    "BMI and body-measurement ratios are not reliable during pregnancy, so we are not showing risk interpretations. Please discuss your measurements with your doctor or midwife.",
  fields: {
    age: { label: "Age", unit: "years" },
    sex: { label: "Gender", unit: "" },
    heightCm: { label: "Height", unit: "cm" },
    weightKg: { label: "Current weight", unit: "kg" },
    goalKg: { label: "Goal weight", unit: "kg" },
    waistCm: { label: "Waist circumference", unit: "cm" },
    hipCm: { label: "Hip circumference", unit: "cm" },
    neckCm: { label: "Neck circumference", unit: "cm" },
  } satisfies Record<KynField, { label: string; unit: string }>,
  sexOptions: { male: "Male", female: "Female" },
  incomplete: "Enter your age, gender, height and weight to see your results.",
  underMinimumAge: "This tool is not designed for children under 5. Please speak with a paediatrician about your child's growth.",
  child:
    "Adult BMI and waist cut-offs do not apply to children and teenagers. Under 18, BMI is read against age- and sex-specific growth charts, which a paediatrician or doctor can interpret for you.",
  childBmi: (bmi: number) => `Calculated BMI: ${bmi.toFixed(1)} kg/m² (not interpreted with adult cut-offs).`,
  summaryTitle: "Your summary",
  nextStep: "Talk to your doctor or book a consultation with ObeNext Health.",
  nextStepCta: "Book a consultation",
  bmi: {
    title: "Body Mass Index (BMI)",
    explain: "BMI compares your weight with your height. Health risks begin at lower BMI values in Asian Indians.",
    unit: "kg/m²",
    classLine: (regular: string, asian: string) => `Standard (WHO): ${regular} | Asian Indian: ${asian}`,
    differs: (regular: string, asian: string) =>
      `Your BMI is ${lower(regular)} by standard cut-offs but in the ${lower(asian)} range for Asian Indians. Health risks begin at lower BMI values in Asian Indians.`,
    limitation:
      "BMI does not account for lean muscle mass, fat distribution or body composition. A normal BMI does not rule out obesity. Waist-based measurements give a better picture in Indians.",
  },
  waist: {
    title: "Waist circumference",
    explain: "Fat around the waist is closely linked to diabetes and heart risk.",
    below: "Below cut-off",
    above: "Abdominal obesity range",
    cutoffLine: (cutoff: number, sex: string) => `Cut-off for ${sex}: ${cutoff} cm or more`,
    add: "Add your waist measurement",
  },
  whr: {
    title: "Waist-to-hip ratio",
    explain: "Compares your waist with your hips to show where fat is stored.",
    below: "Below increased-risk level",
    above: "Increased risk",
    cutoffLine: (cutoff: number, sex: string) => `Increased risk for ${sex}: ${cutoff.toFixed(2)} or more`,
    add: "Add your waist and hip measurements",
  },
  whtr: {
    title: "Waist-to-height ratio",
    explain: "Keep your waist to less than half your height.",
    add: "Add your waist measurement",
  },
  neck: {
    title: "Neck circumference",
    explain: "A larger neck can be a sign of extra upper-body fat.",
    below: "Below cut-off",
    above: "At or above cut-off, may indicate increased upper-body fat",
    cutoffLine: (cutoff: number, sex: string) => `Cut-off for ${sex}: ${cutoff} cm or more`,
    add: "Add your neck measurement",
  },
  activity: {
    label: "Physical activity level",
    placeholder: "Choose your activity level",
    hint: "Used for your daily energy (TDEE) estimate.",
  },
  bmr: {
    title: "Basal Metabolic Rate (BMR)",
    unit: "kcal/day",
    explain:
      "BMR (Basal Metabolic Rate) is the estimated number of calories your body needs each day at complete rest to keep vital functions such as breathing, circulation and temperature control working.",
    footnote: "Estimated value (Mifflin–St Jeor equation). Not a measured metabolic rate. Individual needs may vary. Consult your healthcare provider.",
    gaugeLabel: "Estimated resting energy",
    under18: "BMR estimate is not applicable for patients under 18 years.",
    invalid: "BMR and TDEE are shown only when height is 100–250 cm and weight is 20–300 kg. Please re-check your height and weight.",
    pregnancy: "Energy needs change during pregnancy. Please discuss your calorie needs with your doctor or midwife.",
    estimateTag: "Estimate",
  },
  tdee: {
    title: "Total Daily Energy Expenditure (TDEE)",
    unit: "kcal/day",
    explain:
      "TDEE (Total Daily Energy Expenditure) is the estimated total calories your body uses in a day, including your BMR plus the energy used for daily activity and exercise.",
    footnote: "Estimated value based on BMR and the selected activity level. Not a measured rate. Individual needs may vary. Consult your healthcare provider.",
    activityLine: (label: string, factor: number) => `Activity level: ${label} (multiplier × ${factor})`,
    bmrPart: "BMR (at rest)",
    activityPart: "Daily activity and exercise",
    add: "Choose your activity level",
    addText: "Select your physical activity level above to estimate your total daily energy use.",
  },
  goal: {
    title: "Weight goal",
    explain: "How your goal compares with a healthy weight range for your height.",
    add: "Add a goal weight",
    current: "Current",
    target: "Goal",
    loss: (kg: number, pct: number) => `Weight reduction of ${kg.toFixed(1)} kg (${pct.toFixed(1)}% of your current weight)`,
    gain: (kg: number, pct: number) => `Weight gain of ${kg.toFixed(1)} kg (${pct.toFixed(1)}% of your current weight)`,
    none: "You are already at your goal.",
    goalBmi: (bmi: number, regular: string, asian: string) => `BMI at goal: ${bmi.toFixed(1)} kg/m² (Standard (WHO): ${regular} | Asian Indian: ${asian})`,
    healthyAsian: (min: number, max: number) => `Healthy range for your height (Asian Indian, recommended): ${min.toFixed(1)}–${max.toFixed(1)} kg`,
    healthyRegular: (min: number, max: number) => `Healthy range for your height (Standard (WHO)): ${min.toFixed(1)}–${max.toFixed(1)} kg`,
    underweight: "This goal is in the underweight range. Consider a target within the healthy range shown below.",
    milestone: (kg: number) => `This is a large change. Aim for gradual targets — a good first milestone is ${kg.toFixed(1)} kg, a 5% change from your current weight.`,
  },
  save: {
    title: "Save and track your results",
    intro: "Keep a dated record in your ObeNext account to see how your numbers change over time.",
    signedOut: "Sign in to save these results and see how your numbers change over time.",
    signIn: "Sign in to save",
    createAccount: "Create an account",
    loading: "Checking your account…",
    unavailable: "Saving is unavailable right now. Your results on this screen are not affected.",
    dateLabel: "Assessment date",
    consentLabel: "I agree to ObeNext storing these measurements in my account, as described in this notice.",
    save: "Save results",
    saving: "Saving…",
    saved: (date: string) => `Saved for ${date}. Saving again for the same date replaces that entry.`,
    viewTrend: "View your saved results and trend",
    noticeTitle: "Privacy notice — please read before saving",
    notice: [
      "What we store: the measurements you entered (age, gender, height, weight, and any goal weight, waist, hip and neck values and your pregnancy answer) with the date you choose. Results are recalculated from these numbers whenever you view them.",
      "Why: only so you can look back at your own numbers and see how they change. They are not used for diagnosis, treatment decisions or advertising.",
      "Who can see them: only you, when signed in. They are not shown to ObeNext clinicians or staff in the portal, and they are not sold or shared.",
      "How long: until you delete them or close your account. You can delete one entry or everything, at any time, from the Know Your Numbers page. Deletion is permanent.",
      "These are personal health data under India's Digital Personal Data Protection Act, 2023. You can withdraw your consent at any time by deleting your saved results.",
    ],
    privacyLink: "Read the full privacy policy",
  },
  trend: {
    title: "Your saved results",
    intro: "Each saved date, recalculated with the current reference values.",
    empty: "You have no saved results yet. Fill in your numbers above and choose Save results.",
    single: "Save again on another date to see your trend.",
    signedOut: "Sign in to see the results you have saved.",
    metrics: { weightKg: "Weight", bmi: "BMI", waistCm: "Waist", whtr: "Waist-to-height" },
    table: { date: "Date", weight: "Weight (kg)", bmi: "BMI", waist: "Waist (cm)", whr: "WHR", whtr: "WHtR", neck: "Neck (cm)" },
    noData: "No saved values for this measurement yet.",
    deleteOne: "Delete",
    confirmDelete: "Confirm",
    deleteAll: "Delete all my saved results",
    confirmDeleteAll: "Yes, permanently delete everything",
    cancel: "Cancel",
    deletedAll: "All your saved results have been deleted.",
    limit: (max: number) => `You can keep up to ${max} dated entries.`,
  },
  sexWord: { male: "men", female: "women" },
  addPrompt: "Measure with a tape and add it above.",
  warning: (w: KynWarning, label: string) =>
    w.kind === "hipSmallerThanWaist"
      ? "Your hip measurement is smaller than your waist. Please re-check both measurements."
      : `Please re-check your ${lower(label)} — it is outside the usual range (${w.min}–${w.max}).`,
  disclaimer:
    "Know Your Numbers is an educational and screening tool designed to help you understand selected body measurements and potential health risks. These results do not constitute a medical diagnosis or replace an individual clinical assessment. Please consult a qualified healthcare professional for interpretation and further guidance.",
  disclaimerExtra: "BMI and body measurements may not be accurate for athletes, people with high muscle mass, older adults or pregnant women.",
  sources: "Reference: ESI Clinical Practice Guidelines for the Evaluation and Management of Obesity in India (2022); Asian Indian BMI action points; IDF South Asian waist values; Misra et al. 2025; NICE waist-to-height guidance.",
  commonRules: [
    "Use a flexible, non-stretch tape, snug but not pressing into the skin.",
    "Keep the tape level, parallel to the floor, all the way around.",
    "Measure on bare skin or over thin clothing.",
    "Record in cm to the nearest 0.1 cm. Measure twice; if the values differ by more than 1 cm, measure a third time.",
  ],
  guides: {
    waist: {
      title: "Waist circumference",
      summary: "Measure at the midpoint between the lowest rib you can feel and the top of your hip bone.",
      steps: [
        "Stand upright with your abdomen relaxed and feet together.",
        "Find the lowest rib you can feel and the top of your hip bone (iliac crest), at the side of your body.",
        "Find the midpoint between them and wrap the tape horizontally around your waist at that level.",
        "Read the measurement at the end of a normal breath out, without pulling your stomach in.",
      ],
      keyPoints: ["Keep the tape level all around.", "No bulky clothing.", "Do not hold your breath."],
      imageAlt: "Side view of a standing person with a tape measure at the midpoint between the lowest rib and the top of the hip bone.",
    },
    hip: {
      title: "Hip circumference",
      summary: "Measure around the widest part of your buttocks.",
      steps: [
        "Stand upright with feet together and weight evenly balanced.",
        "Wrap the tape around the fullest part of your buttocks.",
        "Check the tape is level all around and snug against the body.",
        "Read the measurement in cm.",
      ],
      keyPoints: ["Keep the tape parallel to the floor.", "Do not pull it tight.", "Empty your pockets."],
      imageAlt: "Side view of a standing person with a tape measure around the widest part of the buttocks.",
    },
    neck: {
      title: "Neck circumference",
      summary: "Measure around the middle of your neck, just below the Adam's apple.",
      steps: [
        "Sit or stand upright, head level, eyes looking straight ahead, shoulders relaxed.",
        "Place the tape just below the Adam's apple (the bump at the front of the throat).",
        "Keep the tape level at the front and back; it may slope slightly down at the front.",
        "Read the measurement without shrugging or leaning forward.",
      ],
      keyPoints: ["Do not hunch your shoulders.", "The tape touches the skin without pressing in.", "Remove chains or collars."],
      imageAlt: "Front view of a neck with a tape measure placed just below the Adam's apple.",
      note: "Pending clinical team confirmation.",
    },
    height: {
      title: "Height",
      summary: "Measure standing against a wall without shoes.",
      steps: [
        "Remove shoes; stand with heels, buttocks and shoulders against the wall.",
        "Look straight ahead with your chin level.",
        "Place a flat object, such as a book, on your head touching the wall, and mark the spot.",
        "Measure from the floor to the mark in cm.",
      ],
      keyPoints: ["Stand tall but relaxed.", "Keep your heels on the floor."],
      imageAlt: "A person standing against a wall with a book resting flat on their head to mark their height.",
    },
    weight: {
      title: "Weight",
      summary: "Weigh yourself on a flat floor without shoes.",
      steps: [
        "Place the scale on a hard, flat floor.",
        "Remove shoes and heavy clothing.",
        "Stand still with your weight evenly on both feet.",
        "Read the weight in kg.",
      ],
      keyPoints: ["Weigh in the morning, before food.", "Use the same scale each time so trends are comparable."],
      imageAlt: "A person standing still on a weighing scale.",
    },
  } satisfies Record<GuideId, Guide>,
};

/** Overall summary lines for the top of the results (requirements §6). */
export function buildSummary(result: ReadyResult): string[] {
  if (result.suppressed) return [KYN_COPY.pregnantMessage];
  const lines: string[] = [];
  const regular = result.bmi.regular.band!;
  const asian = result.bmi.asianIndian.band!;
  const asianNormal = asian.id === "normal";
  if (result.bmi.differs) {
    lines.push(`Your BMI is in the ${lower(regular.label)} range by standard cut-offs but in the ${lower(asian.label)} range for Asian Indians.`);
  } else if (asianNormal && result.centralRisk) {
    lines.push("Your BMI is in the normal range, but your waist measurements suggest central obesity risk.");
  } else {
    lines.push(`Your BMI is in the ${lower(asian.label)} range for Asian Indians.`);
  }
  if (result.centralRisk && !(asianNormal && !result.bmi.differs)) {
    lines.push("Your waist-based measurements suggest central obesity risk.");
  } else if (!result.centralRisk && result.waist) {
    lines.push("Your waist-based measurements are below the Indian cut-offs.");
  }
  if (!result.waist) lines.push("Add your waist measurement for a fuller picture — waist-based measures matter more for Indians.");
  return lines;
}
