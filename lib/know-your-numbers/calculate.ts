/**
 * Know Your Numbers — pure calculations.
 *
 * No text, no React, no imports at runtime: the config is passed in, so this
 * module can be tested directly with `node --experimental-strip-types`.
 * User-facing wording lives in copy.en.ts.
 */
import type { Band, Classification, KynConfig } from "./thresholds";

export type Sex = "male" | "female";

export type KynInput = {
  age?: number;
  sex?: Sex;
  heightCm?: number;
  weightKg?: number;
  goalKg?: number;
  waistCm?: number;
  hipCm?: number;
  neckCm?: number;
  pregnant?: boolean;
  /** Activity level id from config.energy.activityLevels (for TDEE). */
  activity?: string;
};

export type KynField = "age" | "sex" | "heightCm" | "weightKg" | "goalKg" | "waistCm" | "hipCm" | "neckCm";

export type KynWarning =
  | { field: KynField; kind: "range"; min: number; max: number }
  | { field: "hipCm"; kind: "hipSmallerThanWaist" };

export type Scale = { min: number; max: number };

export type Gauge = {
  value: number;
  scale: Scale;
  bands: readonly Band[];
  /** null when interpretation is suppressed (pregnancy). */
  band: Band | null;
  markerPercent: number;
  outOfScale: boolean;
};

export type BmiCard = {
  value: number;
  regular: Gauge;
  asianIndian: Gauge;
  markers: readonly number[];
  differs: boolean;
};

export type CutoffCard = {
  value: number;
  cutoff: number;
  atOrAbove: boolean;
  gauge: Gauge;
};

export type WhtrCard = { value: number; gauge: Gauge; markers: readonly number[] };

export type GoalCard = {
  currentKg: number;
  goalKg: number;
  direction: "loss" | "gain" | "none";
  differenceKg: number;
  percentChange: number;
  goalBmi: number;
  goalRegular: Band;
  goalAsianIndian: Band;
  healthyAsianIndianKg: { min: number; max: number };
  healthyRegularKg: { min: number; max: number };
  goalUnderweight: boolean;
  largeChange: boolean;
  firstMilestoneKg: number | null;
};

export type ActivityLevel = { id: string; label: string; description: string; factor: number };

export type EnergyResult =
  | { state: "invalid" }
  | {
      state: "ok";
      /** kcal/day, rounded to the nearest whole number. */
      bmr: number;
      bmrPercent: number;
      /** null until an activity level is chosen. */
      tdee: { value: number; activity: ActivityLevel; activityKcal: number } | null;
    };

/** BMR = 10·kg + 6.25·cm − 5·age + 5 (men) / − 161 (women). TDEE = BMR × activity factor. */
export function calculateEnergy(input: { age: number; sex: Sex; heightCm: number; weightKg: number; activity?: string }, config: KynConfig): EnergyResult {
  const e = config.energy;
  const { age, sex, heightCm, weightKg } = input;
  const valid =
    age >= e.minimumAge &&
    heightCm >= e.validHeightCm.min && heightCm <= e.validHeightCm.max &&
    weightKg >= e.validWeightKg.min && weightKg <= e.validWeightKg.max;
  if (!valid) return { state: "invalid" };
  const c = e.coefficients;
  const raw = c.weight * weightKg + c.height * heightCm - c.age * age + (sex === "male" ? c.male : c.female);
  if (!(raw > 0)) return { state: "invalid" };
  const bmr = Math.round(raw);
  const level = e.activityLevels.find((a) => a.id === input.activity);
  const tdeeValue = level ? Math.round(raw * level.factor) : null;
  const span = e.bmrGauge.max - e.bmrGauge.min;
  return {
    state: "ok",
    bmr,
    bmrPercent: Math.min(100, Math.max(0, ((bmr - e.bmrGauge.min) / span) * 100)),
    tdee: level && tdeeValue !== null ? { value: tdeeValue, activity: { ...level }, activityKcal: tdeeValue - bmr } : null,
  };
}

export type KynResult =
  | { state: "incomplete"; missing: KynField[]; warnings: KynWarning[] }
  | { state: "underMinimumAge"; warnings: KynWarning[] }
  | { state: "child"; bmi: number; warnings: KynWarning[] }
  | {
      state: "ready";
      sex: Sex;
      suppressed: boolean;
      bmi: BmiCard;
      waist: CutoffCard | null;
      whr: CutoffCard | null;
      whtr: WhtrCard | null;
      neck: CutoffCard | null;
      goal: GoalCard | null;
      energy: EnergyResult;
      centralRisk: boolean;
      headline: Band | null;
      warnings: KynWarning[];
    };

export function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON * Math.sign(value)) * factor) / factor;
}

const present = (value: number | undefined): value is number => typeof value === "number" && Number.isFinite(value) && value > 0;

export function findBand(bands: readonly Band[], value: number): Band {
  const match = bands.find((band) => value >= band.min && value < band.max);
  return match ?? bands[bands.length - 1];
}

export function gauge(value: number, scale: Scale, bands: readonly Band[], suppressed = false): Gauge {
  const raw = ((value - scale.min) / (scale.max - scale.min)) * 100;
  return {
    value,
    scale,
    bands,
    band: suppressed ? null : findBand(bands, value),
    markerPercent: Math.min(100, Math.max(0, raw)),
    outOfScale: raw < 0 || raw > 100,
  };
}

function cutoffBands(cutoff: number): Band[] {
  return [
    { id: "below", label: "Below cut-off", min: Number.NEGATIVE_INFINITY, max: cutoff, tone: "ok" },
    { id: "atOrAbove", label: "At or above cut-off", min: cutoff, max: Number.POSITIVE_INFINITY, tone: "high" },
  ];
}

function cutoffCard(value: number, cutoff: number, scale: Scale, suppressed: boolean): CutoffCard {
  return { value, cutoff, atOrAbove: value >= cutoff, gauge: gauge(value, scale, cutoffBands(cutoff), suppressed) };
}

export function calculateBmi(weightKg: number, heightCm: number): number {
  return weightKg / (heightCm / 100) ** 2;
}

export function classifyBmi(bmi: number, classification: Classification): Band {
  return findBand(classification.bands, bmi);
}

export function calculateWaistToHeight(waistCm: number, heightCm: number, config: KynConfig, muted: boolean): WhtrCard {
  const value = round(round(waistCm, config.precision.measurement) / heightCm, config.precision.ratio);
  const { scale, bands, markers } = config.whtr;
  return { value, gauge: gauge(value, scale, bands, muted), markers };
}

function collectWarnings(input: KynInput, config: KynConfig): KynWarning[] {
  const warnings: KynWarning[] = [];
  const checks: [KynField, number | undefined, { min: number; max: number }][] = [
    ["age", input.age, config.plausible.age],
    ["heightCm", input.heightCm, config.plausible.heightCm],
    ["weightKg", input.weightKg, config.plausible.weightKg],
    ["goalKg", input.goalKg, config.plausible.goalKg],
    ["waistCm", input.waistCm, config.plausible.waistCm],
    ["hipCm", input.hipCm, config.plausible.hipCm],
    ["neckCm", input.neckCm, config.plausible.neckCm],
  ];
  for (const [field, value, range] of checks) {
    if (typeof value === "number" && Number.isFinite(value) && (value < range.min || value > range.max)) {
      warnings.push({ field, kind: "range", min: range.min, max: range.max });
    }
  }
  if (present(input.waistCm) && present(input.hipCm) && input.hipCm < input.waistCm) {
    warnings.push({ field: "hipCm", kind: "hipSmallerThanWaist" });
  }
  return warnings;
}

function goalCard(currentKg: number, goalKg: number, heightCm: number, config: KynConfig): GoalCard {
  const p = config.precision;
  const h2 = (heightCm / 100) ** 2;
  const difference = round(currentKg - goalKg, p.weight);
  const direction = difference > 0 ? "loss" : difference < 0 ? "gain" : "none";
  const percentChange = round((Math.abs(currentKg - goalKg) / currentKg) * 100, p.percent);
  const goalBmi = round(calculateBmi(goalKg, heightCm), p.bmi);
  const largeChange = percentChange > config.goal.largeChangePercent;
  const step = currentKg * (config.goal.firstMilestonePercent / 100);
  return {
    currentKg,
    goalKg,
    direction,
    differenceKg: Math.abs(difference),
    percentChange,
    goalBmi,
    goalRegular: classifyBmi(goalBmi, config.bmi.regular),
    goalAsianIndian: classifyBmi(goalBmi, config.bmi.asianIndian),
    healthyAsianIndianKg: {
      min: round(config.bmi.healthyRange.asianIndian.min * h2, p.weight),
      max: round(config.bmi.healthyRange.asianIndian.max * h2, p.weight),
    },
    healthyRegularKg: {
      min: round(config.bmi.healthyRange.regular.min * h2, p.weight),
      max: round(config.bmi.healthyRange.regular.max * h2, p.weight),
    },
    goalUnderweight: goalBmi < config.bmi.regular.bands[0].max,
    largeChange,
    firstMilestoneKg: largeChange && direction !== "none" ? round(direction === "loss" ? currentKg - step : currentKg + step, p.weight) : null,
  };
}

export function calculateKyn(input: KynInput, config: KynConfig): KynResult {
  const warnings = collectWarnings(input, config);
  const missing: KynField[] = [];
  if (!present(input.age)) missing.push("age");
  if (input.sex !== "male" && input.sex !== "female") missing.push("sex");
  if (!present(input.heightCm)) missing.push("heightCm");
  if (!present(input.weightKg)) missing.push("weightKg");
  if (missing.length) return { state: "incomplete", missing, warnings };

  const age = input.age as number;
  const sex = input.sex as Sex;
  const heightCm = input.heightCm as number;
  const weightKg = input.weightKg as number;
  const p = config.precision;

  if (age < config.age.minimumSupported) return { state: "underMinimumAge", warnings };

  const bmi = round(calculateBmi(weightKg, heightCm), p.bmi);
  if (age < config.age.adult) return { state: "child", bmi, warnings };

  const suppressed = sex === "female" && input.pregnant === true;
  const regular = gauge(bmi, config.bmi.scale, config.bmi.regular.bands, suppressed);
  const asianIndian = gauge(bmi, config.bmi.scale, config.bmi.asianIndian.bands, suppressed);
  const bmiCard: BmiCard = {
    value: bmi,
    regular,
    asianIndian,
    markers: config.bmi.markers,
    differs: classifyBmi(bmi, config.bmi.regular).id !== classifyBmi(bmi, config.bmi.asianIndian).id,
  };

  const waistCm = present(input.waistCm) ? round(input.waistCm, p.measurement) : null;
  const hipCm = present(input.hipCm) ? round(input.hipCm, p.measurement) : null;
  const neckCm = present(input.neckCm) ? round(input.neckCm, p.measurement) : null;

  const waist = waistCm === null ? null : cutoffCard(waistCm, config.waist.cutoffCm[sex], config.waist.scale, suppressed);
  const whr = waistCm === null || hipCm === null ? null : cutoffCard(round(waistCm / hipCm, p.ratio), config.whr.cutoff[sex], config.whr.scale, suppressed);
  const whtr = waistCm === null ? null : calculateWaistToHeight(waistCm, heightCm, config, suppressed);
  const neck = neckCm === null ? null : cutoffCard(neckCm, config.neck.cutoffCm[sex], config.neck.scale, suppressed);
  const goal = present(input.goalKg) ? goalCard(weightKg, input.goalKg, heightCm, config) : null;

  const whtrFlag = whtr !== null && whtr.value >= config.whtr.bands[2].min;
  const centralRisk = !suppressed && Boolean(waist?.atOrAbove || whr?.atOrAbove || neck?.atOrAbove || whtrFlag);
  const headlineGauge = config.headlineBmi === "regular" ? regular : asianIndian;

  return {
    state: "ready",
    sex,
    suppressed,
    bmi: bmiCard,
    waist,
    whr,
    whtr,
    neck,
    goal,
    energy: calculateEnergy({ age, sex, heightCm, weightKg, activity: input.activity }, config),
    centralRisk,
    headline: headlineGauge.band,
    warnings,
  };
}
