import { z } from "zod";
import type { ReferralSpecialty } from "@/lib/portal/consultation-orders";

export const referralServices = {
  nutrition: { label: "Nutrition", role: "nutritionist" },
  fitness: { label: "Fitness", role: "fitness-trainer" },
  "pharmacy-review": { label: "Pharmacist review", role: "clinical-pharmacist" },
} as const satisfies Record<ReferralSpecialty, { label: string; role: string }>;

const providerId = z.string().min(1).max(150);
const referralId = z.string().uuid();

export const referralHandoffChangeSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("assign"), referralId, providerId, previousProviderId: providerId.nullable() }).strict(),
  z.object({ action: z.literal("acknowledge"), referralId }).strict(),
]);

export type ReferralHandoffChange = z.infer<typeof referralHandoffChangeSchema>;

export type ReferralHandoffs = {
  referrals: {
    id: string;
    specialty: ReferralSpecialty;
    createdAt: string;
    status: "Awaiting assignment" | "Assigned" | "Acknowledged";
    patientName: string | null;
    instructions: string | null;
    providerId: string | null;
    providerName: string | null;
  }[];
  professionals: { id: string; name: string; role: typeof referralServices[ReferralSpecialty]["role"] }[];
};
