/**
 * Know Your Numbers — clinical reference values.
 *
 * Every cut-off used by the tool lives here so the clinical team can review and
 * update values without touching calculation or UI code. Bump `version` whenever
 * a value changes. Bands are half-open: a value belongs to a band when
 * `value >= min && value < max`, so a value exactly on a cut-off falls in the
 * higher (increased-risk) band, as required by the ESI wording ("≥").
 *
 * Values are compared AFTER rounding to the displayed precision, so the number a
 * patient sees always matches its label.
 */

export type Tone = "low" | "ok" | "watch" | "high" | "severe";

export type Band = {
  id: string;
  label: string;
  min: number;
  max: number;
  tone: Tone;
};

export type Classification = {
  id: string;
  label: string;
  source: string;
  bands: readonly Band[];
};

const INF = Number.POSITIVE_INFINITY;
const NEG = Number.NEGATIVE_INFINITY;

export const KYN_CONFIG = {
  version: "kyn-thresholds-2026-12-v1",
  primarySource:
    "Madhu SV, Kapoor N, Das S, Raizada N, Kalra S, on behalf of the Endocrine Society of India. ESI Clinical Practice Guidelines for the Evaluation and Management of Obesity in India. Indian J Endocrinol Metab. 2022;26(4):295-318. doi:10.4103/2230-8210.356236",

  precision: { bmi: 1, ratio: 2, measurement: 1, weight: 1, percent: 1 },

  age: { minimumSupported: 5, adult: 18 },

  /** Soft validation ranges (warnings only, never blocking). */
  plausible: {
    age: { min: 5, max: 120 },
    heightCm: { min: 100, max: 250 },
    weightKg: { min: 20, max: 300 },
    goalKg: { min: 20, max: 300 },
    waistCm: { min: 40, max: 200 },
    hipCm: { min: 50, max: 200 },
    neckCm: { min: 20, max: 70 },
  },

  /** Which BMI classification drives the headline risk message (§12: Asian Indian, configurable). */
  headlineBmi: "asianIndian" as "asianIndian" | "regular",

  bmi: {
    /** Shared axis so one pointer lines up across both scales. */
    scale: { min: 15, max: 40 },
    markers: [18.5, 23, 25, 30, 35],
    regular: {
      id: "regular",
      label: "Standard (WHO)",
      source: "WHO standard adult BMI cut-offs",
      bands: [
        { id: "underweight", label: "Underweight", min: NEG, max: 18.5, tone: "low" },
        { id: "normal", label: "Normal", min: 18.5, max: 25, tone: "ok" },
        { id: "overweight", label: "Overweight", min: 25, max: 30, tone: "watch" },
        { id: "obese", label: "Obese", min: 30, max: 35, tone: "high" },
        { id: "extremely-obese", label: "Extremely obese", min: 35, max: INF, tone: "severe" },
      ],
    } satisfies Classification,
    asianIndian: {
      id: "asianIndian",
      label: "Asian Indian",
      source: "Asian Indian BMI action points 23 and 25 (ESI 2022)",
      bands: [
        { id: "underweight", label: "Underweight", min: NEG, max: 18.5, tone: "low" },
        { id: "normal", label: "Normal", min: 18.5, max: 23, tone: "ok" },
        { id: "overweight", label: "Overweight", min: 23, max: 25, tone: "watch" },
        { id: "obese", label: "Obese", min: 25, max: INF, tone: "high" },
      ],
    } satisfies Classification,
    /** Healthy weight ranges shown on the goal card (upper values as written in the requirement). */
    healthyRange: {
      asianIndian: { min: 18.5, max: 22.9 },
      regular: { min: 18.5, max: 24.9 },
    },
  },

  waist: {
    source: "ESI 2022; IDF South Asian values; Indian obesity definition revised 2025 (Misra et al.)",
    cutoffCm: { male: 90, female: 80 },
    scale: { min: 50, max: 130 },
  },

  whr: {
    source: "ESI 2022",
    cutoff: { male: 0.9, female: 0.8 },
    /** Optional alternate reference the clinical team may enable later. */
    alternate: { id: "who", label: "WHO", cutoff: { male: 0.9, female: 0.85 }, enabled: false },
    scale: { min: 0.6, max: 1.2 },
  },

  whtr: {
    source: "NICE guideline, adults with BMI under 35",
    adultBmiLimit: 35,
    scale: { min: 0.35, max: 0.75 },
    markers: [0.4, 0.5, 0.6],
    bands: [
      { id: "low", label: "May be too low", min: NEG, max: 0.4, tone: "low" },
      { id: "healthy", label: "Healthy", min: 0.4, max: 0.5, tone: "ok" },
      { id: "increased", label: "Increased risk", min: 0.5, max: 0.6, tone: "watch" },
      { id: "high", label: "High risk", min: 0.6, max: INF, tone: "severe" },
    ] as readonly Band[],
  },

  neck: {
    source: "ESI 2022",
    cutoffCm: { male: 37, female: 35 },
    scale: { min: 25, max: 50 },
  },

  /** BMR (Mifflin–St Jeor) and TDEE (BMR × activity factor). Adults only. */
  energy: {
    source: "Mifflin–St Jeor equation",
    minimumAge: 18,
    /** Outside these ranges BMR/TDEE are not calculated or shown. */
    validHeightCm: { min: 100, max: 250 },
    validWeightKg: { min: 20, max: 300 },
    coefficients: { weight: 10, height: 6.25, age: 5, male: 5, female: -161 },
    activityLevels: [
      { id: "sedentary", label: "Sedentary", description: "Little or no exercise", factor: 1.2 },
      { id: "light", label: "Lightly active", description: "Light exercise 1–3 days/week", factor: 1.375 },
      { id: "moderate", label: "Moderately active", description: "Moderate exercise 3–5 days/week", factor: 1.55 },
      { id: "very", label: "Very active", description: "Hard exercise 6–7 days/week", factor: 1.725 },
      { id: "extra", label: "Extra active", description: "Very hard exercise or physically demanding occupation", factor: 1.9 },
    ],
    /** Display range for the BMR gauge (kcal/day). */
    bmrGauge: { min: 800, max: 2800 },
  },

  goal: {
    largeChangePercent: 10,
    firstMilestonePercent: 5,
  },
} as const;

export type KynConfig = typeof KYN_CONFIG;
