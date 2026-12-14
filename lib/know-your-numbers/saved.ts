import { z } from "zod";
import type { KynInput } from "./calculate";

/** Must match notice_version in the kyn_saved_results database function. */
export const KYN_SAVE_NOTICE_VERSION = "kyn-save-v1";

const measurement = (min: number, max: number) => z.number().finite().min(min).max(max);
const optionalMeasurement = (min: number, max: number) => measurement(min, max).nullable();

export const kynSaveEntrySchema = z.object({
  assessedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date."),
  age: z.number().int("Age must be a whole number.").min(18, "Results can be saved for adults (18+) only.").max(120),
  sex: z.enum(["male", "female"]),
  heightCm: measurement(50, 272),
  weightKg: measurement(10, 400),
  goalKg: optionalMeasurement(10, 400),
  waistCm: optionalMeasurement(20, 300),
  hipCm: optionalMeasurement(20, 300),
  neckCm: optionalMeasurement(10, 100),
  pregnant: z.boolean(),
  thresholdsVersion: z.string().min(1).max(64),
  consentVersion: z.literal(KYN_SAVE_NOTICE_VERSION, { errorMap: () => ({ message: "Please agree to the privacy notice before saving." }) }),
});

export const kynResultsChangeSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("save"), entry: kynSaveEntrySchema }),
  z.object({ action: z.literal("delete"), id: z.string().uuid() }),
  z.object({ action: z.literal("delete-all") }),
]);

export type KynSaveEntry = z.infer<typeof kynSaveEntrySchema>;
export type KynResultsChange = z.infer<typeof kynResultsChangeSchema>;

export type SavedKynResult = {
  id: string;
  assessedOn: string;
  age: number;
  sex: "male" | "female";
  heightCm: number;
  weightKg: number;
  goalKg: number | null;
  waistCm: number | null;
  hipCm: number | null;
  neckCm: number | null;
  pregnant: boolean;
  thresholdsVersion: string;
  consentVersion: string;
  consentedAt: string;
  updatedAt: string;
};

export type SavedKynResponse = { noticeVersion: string; maxEntries: number; results: SavedKynResult[] };

/** Numbers from Postgres numeric arrive as JSON numbers; keep the shape strict for the UI. */
export function toKynInput(entry: SavedKynResult): KynInput {
  return {
    age: Number(entry.age),
    sex: entry.sex,
    heightCm: Number(entry.heightCm),
    weightKg: Number(entry.weightKg),
    goalKg: entry.goalKg === null ? undefined : Number(entry.goalKg),
    waistCm: entry.waistCm === null ? undefined : Number(entry.waistCm),
    hipCm: entry.hipCm === null ? undefined : Number(entry.hipCm),
    neckCm: entry.neckCm === null ? undefined : Number(entry.neckCm),
    pregnant: entry.pregnant,
  };
}

/** Today's date in India, as YYYY-MM-DD (the database checks dates against Asia/Kolkata). */
export function todayInIndia(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}
