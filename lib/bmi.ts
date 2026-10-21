export const BMI_STANDARD = {
  id: "international-adult-v1",
  label: "General adult BMI categories",
  minimumAdultAge: 18,
  plausibleHeightCm: { min: 80, max: 250 },
  plausibleWeightKg: { min: 20, max: 400 },
  scale: { min: 12, max: 40 },
  categories: [
    { id: "underweight", label: "Underweight", min: Number.NEGATIVE_INFINITY, max: 18.5 },
    { id: "healthy", label: "Healthy range", min: 18.5, max: 25 },
    { id: "overweight", label: "Overweight", min: 25, max: 30 },
    { id: "obesity", label: "Obesity range", min: 30, max: Number.POSITIVE_INFINITY },
  ],
} as const;

export type BmiCategoryId = (typeof BMI_STANDARD.categories)[number]["id"];

export type BmiResult =
  | { state: "empty" }
  | { state: "minor" }
  | { state: "invalid"; message: string }
  | {
      state: "ready";
      raw: number;
      display: string;
      category: BmiCategoryId;
      categoryLabel: string;
      markerPercent: number;
      isOutsideScale: boolean;
    };

const finitePositive = (value: number) => Number.isFinite(value) && value > 0;

export function calculateBmi(weightKg: number, heightCm: number): number {
  return weightKg / (heightCm / 100) ** 2;
}

export function getBmiResult(ageInput: string, heightInput: string, weightInput: string): BmiResult {
  if (!ageInput || !heightInput || !weightInput) return { state: "empty" };

  const age = Number(ageInput);
  const heightCm = Number(heightInput);
  const weightKg = Number(weightInput);

  if (!finitePositive(age) || !Number.isInteger(age) || age > 120) {
    return { state: "invalid", message: "Enter an age between 1 and 120 years." };
  }
  if (age < BMI_STANDARD.minimumAdultAge) return { state: "minor" };
  if (!finitePositive(heightCm) || heightCm < BMI_STANDARD.plausibleHeightCm.min || heightCm > BMI_STANDARD.plausibleHeightCm.max) {
    return { state: "invalid", message: "Enter a height between 80 and 250 cm." };
  }
  if (!finitePositive(weightKg) || weightKg < BMI_STANDARD.plausibleWeightKg.min || weightKg > BMI_STANDARD.plausibleWeightKg.max) {
    return { state: "invalid", message: "Enter a weight between 20 and 400 kg." };
  }

  const raw = calculateBmi(weightKg, heightCm);
  const category = BMI_STANDARD.categories.find((item) => raw >= item.min && raw < item.max)!;
  const unclamped = ((raw - BMI_STANDARD.scale.min) / (BMI_STANDARD.scale.max - BMI_STANDARD.scale.min)) * 100;

  return {
    state: "ready",
    raw,
    display: raw.toFixed(1),
    category: category.id,
    categoryLabel: category.label,
    markerPercent: Math.min(100, Math.max(0, unclamped)),
    isOutsideScale: unclamped < 0 || unclamped > 100,
  };
}
